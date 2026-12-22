-- Shared platform schema for Buy Property in Spain / Italy.
-- Every site-specific row carries site_id; composite foreign keys stop a row on one site pointing at the other.

create schema if not exists app;
grant usage on schema app to anon, authenticated, service_role;

-- ───────────────────────── Sites ─────────────────────────
create table public.sites (
  id text primary key check (id ~ '^[a-z]+$'),
  name text not null,
  country text not null,
  currency text not null default 'EUR',
  reference_prefix text not null unique,
  property_counter int not null default 0,
  default_locale text not null default 'en',
  published_locales text[] not null default '{en}',
  is_live boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.site_domains (
  host text primary key check (host = lower(host)),
  site_id text not null references public.sites on delete cascade,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index site_domains_primary on public.site_domains (site_id) where is_primary;

create table public.site_settings (
  site_id text not null references public.sites on delete cascade,
  key text not null,
  value jsonb not null default '{}',
  is_public boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (site_id, key)
);

-- ───────────────────────── Staff ─────────────────────────
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  full_name text not null default '',
  role text not null default 'editor' check (role in ('owner', 'editor')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_site_access (
  user_id uuid not null references public.profiles on delete cascade,
  site_id text not null references public.sites on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, site_id)
);

-- Role helpers. Owner rights exist only in a session that has passed two-factor (aal2).
create function app.is_owner() returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt() ->> 'aal') = 'aal2', false)
     and exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'owner' and p.is_active)
$$;
create function app.can_edit(p_site text) returns boolean language sql stable security definer set search_path = '' as $$
  select app.is_owner() or exists (
    select 1 from public.profiles p join public.user_site_access a on a.user_id = p.id
    where p.id = (select auth.uid()) and p.role = 'editor' and p.is_active and a.site_id = p_site)
$$;
create function app.is_staff() returns boolean language sql stable security definer set search_path = '' as $$
  select app.is_owner() or exists (
    select 1 from public.profiles p where p.id = (select auth.uid()) and p.role = 'editor' and p.is_active)
$$;

-- ───────────────────────── Places ─────────────────────────
create table public.regions (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  status text not null default 'draft' check (status in ('draft', 'published')),
  hero jsonb,
  content jsonb not null default '{}',
  seo jsonb not null default '{}',
  lat numeric(8,5), lng numeric(8,5),
  sort int not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (site_id, slug), unique (id, site_id)
);

create table public.areas (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  region_id uuid not null,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  summary text not null default '',
  status text not null default 'draft' check (status in ('draft', 'published')),
  hero jsonb,
  content jsonb not null default '{}',
  seo jsonb not null default '{}',
  lat numeric(8,5), lng numeric(8,5),
  sort int not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (region_id, site_id) references public.regions (id, site_id),
  unique (site_id, slug), unique (id, site_id), unique (id, region_id)
);
create index on public.areas (region_id);

-- ───────────────────────── Agencies ─────────────────────────
create table public.agencies (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  name text not null,
  website text,
  country text,
  email text,
  phone text,
  status text not null default 'prospect' check (status in ('prospect', 'active', 'paused', 'ended')),
  region_ids uuid[] not null default '{}',
  area_ids uuid[] not null default '{}',
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, site_id)
);
create table public.agency_contacts (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies on delete cascade,
  name text not null, position text, email text, phone text,
  is_main boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on public.agency_contacts (agency_id);
create table public.agency_documents (
  id uuid primary key default gen_random_uuid(),
  agency_id uuid not null references public.agencies on delete cascade,
  name text not null, path text not null unique, mime text, size int,
  created_at timestamptz not null default now()
);
create index on public.agency_documents (agency_id);

-- ───────────────────────── Properties ─────────────────────────
create table public.properties (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  reference text not null unique,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null default '',
  description text not null default '',
  type text check (type in ('apartment','penthouse','villa','townhouse','country-house','new-development','land')),
  status text not null default 'draft' check (status in ('draft','available','reserved','sold','hidden')),
  is_featured boolean not null default false,
  featured_order int not null default 0,
  is_test boolean not null default false,
  region_id uuid, area_id uuid,
  approx_lat numeric(6,2), approx_lng numeric(6,2),
  price numeric(14,2) check (price > 0),
  price_on_request boolean not null default false,
  currency text not null default 'EUR',
  community_fees numeric(12,2) check (community_fees >= 0),
  property_tax numeric(12,2) check (property_tax >= 0),
  other_costs text,
  bedrooms int check (bedrooms >= 0), bathrooms int check (bathrooms >= 0),
  living_area numeric(10,2) check (living_area > 0),
  terrace_area numeric(10,2) check (terrace_area > 0),
  land_area numeric(12,2) check (land_area > 0),
  parking_spaces int check (parking_spaces >= 0),
  floor text,
  year_built int check (year_built between 1200 and 2100),
  condition text check (condition in ('new','ready','updating','renovation')),
  energy_rating text check (energy_rating in ('A','B','C','D','E','F','G')),
  energy_exempt boolean not null default false,
  nearby jsonb not null default '[]',
  seo jsonb not null default '{}',
  -- maintained by triggers, for fast cards and filters
  cover jsonb,
  photo_count int not null default 0,
  feature_slugs text[] not null default '{}',
  lifestyle_slugs text[] not null default '{}',
  published_at timestamptz, sold_at timestamptz, deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not (price_on_request and price is not null)),
  foreign key (region_id, site_id) references public.regions (id, site_id),
  foreign key (area_id, site_id) references public.areas (id, site_id),
  foreign key (area_id, region_id) references public.areas (id, region_id),
  unique (site_id, slug), unique (id, site_id)
);
create index properties_live on public.properties (site_id, published_at desc) where status in ('available','reserved') and deleted_at is null;
create index on public.properties (area_id);
create index on public.properties (region_id);
create index on public.properties (site_id, price);
create index on public.properties using gin (feature_slugs);
create index on public.properties using gin (lifestyle_slugs);

-- Everything here is confidential. It lives apart so no public query can ever select it.
create table public.property_private (
  property_id uuid primary key,
  site_id text not null,
  agency_id uuid,
  agency_reference text,
  asking_price numeric(14,2) check (asking_price > 0),
  exact_address text,
  exact_lat numeric(9,6), exact_lng numeric(9,6),
  internal_notes text not null default '',
  last_confirmed_at date,
  publication_permission boolean not null default false,
  permission_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (property_id, site_id) references public.properties (id, site_id) on delete cascade,
  foreign key (agency_id, site_id) references public.agencies (id, site_id)
);
create index on public.property_private (agency_id);

create table public.property_photos (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties on delete cascade,
  path text not null,
  alt text not null default '',
  caption text,
  credit text,
  width int not null, height int not null,
  position int not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);
create index on public.property_photos (property_id, position);
create unique index property_photos_cover on public.property_photos (property_id) where is_cover;

create table public.property_media (
  id uuid primary key default gen_random_uuid(),
  property_id uuid not null references public.properties on delete cascade,
  kind text not null check (kind in ('floor_plan','video','tour','document')),
  title text not null default '',
  path text, url text check (url is null or url ~ '^https://'),
  width int, height int,
  is_approved boolean not null default false,
  position int not null default 0,
  created_at timestamptz not null default now(),
  check ((path is null) <> (url is null))
);
create index on public.property_media (property_id);

create table public.features (
  slug text primary key, name text not null, is_filter boolean not null default false, sort int not null default 0,
  created_at timestamptz not null default now()
);
create table public.property_features (
  property_id uuid not null references public.properties on delete cascade,
  feature_slug text not null references public.features on update cascade on delete cascade,
  primary key (property_id, feature_slug)
);
create index on public.property_features (feature_slug);

create table public.lifestyles (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  slug text not null, name text not null, description text not null default '',
  image jsonb, sort int not null default 0,
  status text not null default 'published' check (status in ('draft','published')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (site_id, slug)
);
create table public.property_lifestyles (
  property_id uuid not null references public.properties on delete cascade,
  lifestyle_id uuid not null references public.lifestyles on delete cascade,
  primary key (property_id, lifestyle_id)
);
create index on public.property_lifestyles (lifestyle_id);

-- ───────────────────────── People, enquiries, deals ─────────────────────────
create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text, phone text,
  email_normalized text generated always as (lower(btrim(email))) stored,
  phone_normalized text generated always as (nullif(regexp_replace(regexp_replace(phone, '^\s*00', ''), '\D', '', 'g'), '')) stored,
  notes text not null default '',
  marketing_consent boolean not null default false,
  marketing_consent_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index contacts_email on public.contacts (email_normalized);
create index on public.contacts (phone_normalized);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  type text not null check (type in ('property','requirements','seller','contact')),
  stage text not null default 'new' check (stage in ('new','contacted','sent_to_agency','viewing','offer','completed','lost')),
  contact_id uuid references public.contacts on delete set null,
  property_id uuid, region_id uuid, area_id uuid, agency_id uuid,
  name text not null, email text not null, phone text,
  preferred_contact text check (preferred_contact in ('email','phone','whatsapp')),
  message text not null default '',
  details jsonb not null default '{}',
  source text not null default 'direct',
  attribution jsonb not null default '{}',
  marketing_consent boolean not null default false,
  assigned_to uuid references public.profiles on delete set null,
  next_follow_up date,
  idempotency_key uuid not null unique,
  ip_hash text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (id, site_id),
  foreign key (property_id, site_id) references public.properties (id, site_id) on delete set null (property_id),
  foreign key (region_id, site_id) references public.regions (id, site_id),
  foreign key (area_id, site_id) references public.areas (id, site_id),
  foreign key (agency_id, site_id) references public.agencies (id, site_id) on delete set null (agency_id)
);
create index on public.enquiries (site_id, created_at desc);
create index on public.enquiries (contact_id);
create index on public.enquiries (property_id);
create index on public.enquiries (agency_id);
create index on public.enquiries (ip_hash, created_at);

create table public.activities (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries on delete cascade,
  actor_id uuid references public.profiles on delete set null,
  kind text not null check (kind in ('created','stage','note','introduction','assignment','reminder','deal','email')),
  body text not null default '', data jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index on public.activities (enquiry_id, created_at);
create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  enquiry_id uuid not null references public.enquiries on delete cascade,
  due_on date not null, body text not null, done_at timestamptz,
  created_by uuid default auth.uid() references public.profiles on delete set null,
  created_at timestamptz not null default now()
);
create index on public.reminders (due_on) where done_at is null;
create index on public.reminders (enquiry_id);
create table public.introductions (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  enquiry_id uuid not null, agency_id uuid not null, property_id uuid,
  introduced_at timestamptz not null default now(),
  introduced_by uuid default auth.uid() references public.profiles on delete set null,
  method text, notes text not null default '',
  created_at timestamptz not null default now(),
  foreign key (enquiry_id, site_id) references public.enquiries (id, site_id) on delete cascade,
  foreign key (agency_id, site_id) references public.agencies (id, site_id),
  foreign key (property_id, site_id) references public.properties (id, site_id) on delete set null (property_id)
);
create index on public.introductions (enquiry_id);
create index on public.introductions (agency_id);

create table public.deals (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  title text not null,
  contact_id uuid references public.contacts on delete set null,
  enquiry_id uuid, property_id uuid, agency_id uuid,
  stage text not null default 'introduced' check (stage in ('introduced','viewing','offer','reserved','completed','lost')),
  introduced_on date, expected_completion date, completed_on date,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  foreign key (enquiry_id, site_id) references public.enquiries (id, site_id) on delete set null (enquiry_id),
  foreign key (property_id, site_id) references public.properties (id, site_id) on delete set null (property_id),
  foreign key (agency_id, site_id) references public.agencies (id, site_id)
);
create index on public.deals (site_id, stage);
create index on public.deals (enquiry_id);
create table public.deal_financials (
  deal_id uuid primary key references public.deals on delete cascade,
  transaction_value numeric(14,2) check (transaction_value >= 0),
  percentage numeric(6,3) check (percentage between 0 and 100),
  commission numeric(14,2) generated always as (round(transaction_value * percentage / 100, 2)) stored,
  currency text not null default 'EUR',
  payment_status text not null default 'not_due' check (payment_status in ('not_due','invoiced','part_paid','paid','overdue')),
  payment_date date, notes text not null default '',
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);

-- ───────────────────────── Content ─────────────────────────
create table public.pages (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  slug text not null, title text not null,
  kind text not null default 'page' check (kind in ('page','legal','landing')),
  status text not null default 'draft' check (status in ('draft','published')),
  content jsonb not null default '{}',
  draft_content jsonb,
  seo jsonb not null default '{}',
  published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (site_id, slug)
);
create table public.content_revisions (
  id uuid primary key default gen_random_uuid(),
  entity text not null, entity_id uuid not null, content jsonb not null,
  created_by uuid default auth.uid() references public.profiles on delete set null,
  created_at timestamptz not null default now()
);
create index on public.content_revisions (entity_id, created_at desc);
create table public.guide_categories (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites, slug text not null, name text not null, sort int not null default 0,
  created_at timestamptz not null default now(), unique (site_id, slug), unique (id, site_id)
);
create table public.guides (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  slug text not null check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null, excerpt text not null default '', body text not null default '',
  cover jsonb, category_id uuid, author text,
  is_featured boolean not null default false,
  region_id uuid, area_ids uuid[] not null default '{}',
  status text not null default 'draft' check (status in ('draft','published')),
  requires_review boolean not null default false,
  review_status text not null default 'pending' check (review_status in ('pending','approved')),
  reviewed_by text, reviewed_on date,
  seo jsonb not null default '{}',
  published_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (site_id, slug),
  foreign key (category_id, site_id) references public.guide_categories (id, site_id),
  foreign key (region_id, site_id) references public.regions (id, site_id),
  constraint legal_review_before_publication check (
    status <> 'published' or not requires_review or (review_status = 'approved' and reviewed_by is not null and reviewed_on is not null))
);
create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  placement text not null, question text not null, answer text not null, sort int not null default 0,
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on public.faqs (site_id, placement);
create table public.translations (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  entity text not null, entity_id uuid not null, locale text not null check (locale ~ '^[a-z]{2}$'),
  fields jsonb not null default '{}',
  status text not null default 'draft' check (status in ('draft','published')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (entity, entity_id, locale)
);
create table public.media_assets (
  path text primary key,
  site_id text not null references public.sites,
  alt text not null default '', credit text, width int not null, height int not null, size int,
  created_at timestamptz not null default now()
);
create index on public.media_assets (site_id, created_at desc);
create table public.redirects (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  match text not null default 'exact' check (match in ('exact','prefix')),
  source text not null check (source ~ '^/' and source !~ '//'),
  target text check (target is null or target ~ '^/[^/]' or target = '/' or target ~ '^https://'),
  status_code int not null default 301 check (status_code in (301, 302, 410)),
  note text, is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (site_id, source),
  check ((status_code = 410) = (target is null)),
  check (target is distinct from source)
);

-- ───────────────────────── Operations ─────────────────────────
create table public.email_jobs (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  enquiry_id uuid references public.enquiries on delete cascade,
  template text not null, recipient text not null,
  status text not null default 'queued' check (status in ('queued','sending','sent','failed')),
  attempts int not null default 0, next_attempt_at timestamptz not null default now(),
  last_error text, provider_id text, sent_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on public.email_jobs (next_attempt_at) where status in ('queued','sending');
create table public.consent_records (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  subject text not null check (subject in ('cookies','marketing')),
  visitor_id uuid, contact_id uuid references public.contacts on delete cascade,
  choices jsonb not null, policy_version text,
  created_at timestamptz not null default now()
);
create index on public.consent_records (contact_id);
create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid, table_name text not null, record_id text, action text not null,
  changed text[], created_at timestamptz not null default now()
);
create index on public.audit_logs (created_at desc);

-- Homes sent in by visitors, the newsletter about new homes, and translated content.

-- ───────────── Homes sent in by visitors ─────────────
-- What a visitor sends never becomes a property by itself: the Owner reads it and accepts it, which makes a draft.
create table public.property_submissions (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  status text not null default 'new' check (status in ('new','accepted','declined')),
  name text not null check (length(name) between 2 and 120),
  email text not null check (length(email) <= 200),
  phone text not null check (length(phone) <= 40),
  locale text not null default 'en' check (locale ~ '^[a-z]{2}$'),
  details jsonb not null default '{}' check (pg_column_size(details) < 40000),
  photo_count int not null default 0 check (photo_count between 0 and 12),
  note text not null default '',
  property_id uuid references public.properties on delete set null,
  policy_version text, attribution jsonb not null default '{}',
  idempotency_key uuid not null unique, ip_hash text,
  reviewed_at timestamptz, reviewed_by uuid references public.profiles on delete set null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on public.property_submissions (site_id, status, created_at desc);
create index on public.property_submissions (ip_hash, created_at) where ip_hash is not null;
create index on public.property_submissions (property_id);
create index on public.property_submissions (reviewed_by);

-- ───────────── Newsletter ─────────────
-- Nobody receives anything but the confirmation until they have pressed the button in it.
create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  site_id text not null references public.sites,
  email text not null check (length(email) <= 200),
  locale text not null default 'en' check (locale ~ '^[a-z]{2}$'),
  status text not null default 'pending' check (status in ('pending','confirmed','unsubscribed')),
  token uuid not null default gen_random_uuid() unique,
  policy_version text, ip_hash text,
  asked_at timestamptz not null default now(), confirmed_at timestamptz, unsubscribed_at timestamptz,
  covered_until timestamptz, -- homes published up to here have been written about
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create unique index on public.newsletter_subscribers (site_id, lower(email));
create index on public.newsletter_subscribers (ip_hash, asked_at) where ip_hash is not null;

alter table public.email_jobs add column data jsonb not null default '{}',
  add column submission_id uuid references public.property_submissions on delete cascade,
  add column subscriber_id uuid references public.newsletter_subscribers on delete cascade;
create index on public.email_jobs (submission_id);
create index on public.email_jobs (subscriber_id);

do $$ declare t text; begin
  foreach t in array array['property_submissions','newsletter_subscribers'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('create policy owner on public.%I for all to authenticated using ((select app.is_owner())) with check ((select app.is_owner()))', t);
    execute format('create trigger touch before update on public.%I for each row execute function app.touch()', t);
    execute format('create trigger audit after update or delete on public.%I for each row execute function app.audit()', t);
  end loop;
end $$;

create function public.submit_property(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v public.property_submissions; v_site text := p ->> 'site_id'; v_owner text; begin
  select * into v from public.property_submissions where idempotency_key = (p ->> 'idempotency_key')::uuid;
  if found then return jsonb_build_object('id', v.id, 'photos', case when v.status = 'new' then v.photo_count else 0 end, 'duplicate', true); end if;
  if p ->> 'ip_hash' is not null and (select count(*) from public.property_submissions where ip_hash = p ->> 'ip_hash' and created_at > now() - interval '1 hour') >= 3 then
    raise exception 'RATE_LIMITED' using errcode = 'P0001';
  end if;
  insert into public.property_submissions (site_id, name, email, phone, locale, details, photo_count, policy_version, attribution, idempotency_key, ip_hash)
    values (v_site, p ->> 'name', lower(btrim(p ->> 'email')), p ->> 'phone', coalesce(p ->> 'locale', 'en'), coalesce(p -> 'details', '{}'), coalesce((p ->> 'photos')::int, 0), p ->> 'policy_version', coalesce(p -> 'attribution', '{}'), (p ->> 'idempotency_key')::uuid, p ->> 'ip_hash')
    returning * into v;
  select value ->> 'notify_email' into v_owner from public.site_settings where site_id = v_site and key = 'notifications';
  insert into public.email_jobs (site_id, submission_id, template, recipient) values (v_site, v.id, 'submission_received', v.email);
  if coalesce(v_owner, '') <> '' then insert into public.email_jobs (site_id, submission_id, template, recipient) values (v_site, v.id, 'submission_notification', v_owner); end if;
  return jsonb_build_object('id', v.id, 'photos', v.photo_count, 'duplicate', false);
end $$;

-- The answer is the same whether or not the address was already known.
create function public.newsletter_subscribe(p jsonb) returns uuid language plpgsql security definer set search_path = '' as $$
declare v public.newsletter_subscribers; v_site text := p ->> 'site_id'; v_email text := lower(btrim(p ->> 'email')); v_ip text := p ->> 'ip_hash'; v_known boolean; v_wait boolean; begin
  if v_ip is not null and (select count(*) from public.newsletter_subscribers where ip_hash = v_ip and asked_at > now() - interval '10 minutes') >= 5 then
    raise exception 'RATE_LIMITED' using errcode = 'P0001';
  end if;
  select * into v from public.newsletter_subscribers where site_id = v_site and lower(email) = v_email for update;
  v_known := found; v_wait := v_known and v.status = 'pending' and v.asked_at > now() - interval '10 minutes';
  if v_known and (v.status = 'confirmed' or v_wait) then return null; end if;
  if v_known then
    update public.newsletter_subscribers set status = 'pending', token = gen_random_uuid(), locale = coalesce(p ->> 'locale', 'en'), policy_version = p ->> 'policy_version', ip_hash = v_ip, asked_at = now(), confirmed_at = null, unsubscribed_at = null where id = v.id returning * into v;
  else
    insert into public.newsletter_subscribers (site_id, email, locale, policy_version, ip_hash) values (v_site, v_email, coalesce(p ->> 'locale', 'en'), p ->> 'policy_version', v_ip)
      on conflict (site_id, lower(email)) do nothing returning * into v;
    if v.id is null then return null; end if;
  end if;
  insert into public.email_jobs (site_id, subscriber_id, template, recipient) values (v_site, v.id, 'newsletter_confirm', v_email);
  return v.id;
end $$;

create function public.newsletter_answer(p_site text, p_token uuid, p_yes boolean) returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if p_yes then
    update public.newsletter_subscribers set status = 'confirmed', confirmed_at = coalesce(confirmed_at, now()), covered_until = coalesce(covered_until, now()) where site_id = p_site and token = p_token and status in ('pending', 'confirmed');
  else
    update public.newsletter_subscribers set status = 'unsubscribed', unsubscribed_at = coalesce(unsubscribed_at, now()) where site_id = p_site and token = p_token;
  end if;
  return found;
end $$;

-- Once a day: one email to everyone whose last one is a week old, and only if homes were added since.
create function public.queue_newsletters(p_tests boolean) returns int language plpgsql security definer set search_path = '' as $$
declare s record; n int := 0; begin
  for s in select * from public.newsletter_subscribers x where x.status = 'confirmed'
      and not exists (select 1 from public.email_jobs j where j.subscriber_id = x.id and j.template = 'newsletter' and j.created_at > now() - interval '6 days 20 hours')
      and exists (select 1 from public.properties h where h.site_id = x.site_id and h.status = 'available' and h.deleted_at is null and (p_tests or not h.is_test) and h.published_at > x.covered_until)
      order by x.covered_until limit 500 for update skip locked loop
    insert into public.email_jobs (site_id, subscriber_id, template, recipient, data) values (s.site_id, s.id, 'newsletter', s.email, jsonb_build_object('since', s.covered_until));
    update public.newsletter_subscribers set covered_until = now() where id = s.id;
    n := n + 1;
  end loop;
  return n;
end $$;

-- The sender can now also be asked for the emails of one submission or one subscriber.
drop function public.claim_email_jobs(int, uuid);
create function public.claim_email_jobs(p_limit int, p_enquiry uuid default null, p_submission uuid default null, p_subscriber uuid default null) returns setof public.email_jobs language sql security definer set search_path = '' as $$
  update public.email_jobs set status = 'sending', attempts = attempts + 1, next_attempt_at = now() + interval '10 minutes'
  where id in (select id from public.email_jobs where status in ('queued','sending') and next_attempt_at <= now() and attempts < 6
                 and (p_enquiry is null or enquiry_id = p_enquiry) and (p_submission is null or submission_id = p_submission) and (p_subscriber is null or subscriber_id = p_subscriber)
               order by created_at limit p_limit for update skip locked) returning *
$$;

-- Daily housekeeping. Returns the submissions whose photographs must leave the private storage too.
create function public.tidy_forms() returns jsonb language plpgsql security definer set search_path = '' as $$
declare ids uuid[]; begin
  with gone as (delete from public.property_submissions where status <> 'new' and reviewed_at < now() - interval '60 days' returning id) select coalesce(array_agg(id), '{}') into ids from gone;
  update public.property_submissions set ip_hash = null where ip_hash is not null and created_at < now() - interval '1 day';
  update public.newsletter_subscribers set ip_hash = null where ip_hash is not null and asked_at < now() - interval '1 day';
  delete from public.newsletter_subscribers where status = 'pending' and asked_at < now() - interval '14 days';
  return to_jsonb(ids);
end $$;

-- ───────────── Translated content ─────────────
-- A translation is as public as the thing it translates, so nothing unpublished can be read in another language.
create function app.translation_is_public(p_entity text, p_id uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select case p_entity
    when 'regions' then exists (select 1 from public.regions where id = p_id and status = 'published')
    when 'areas' then exists (select 1 from public.areas where id = p_id and status = 'published')
    when 'lifestyles' then exists (select 1 from public.lifestyles where id = p_id and status = 'published')
    when 'pages' then exists (select 1 from public.pages where id = p_id and status = 'published')
    when 'guides' then exists (select 1 from public.guides where id = p_id and status = 'published')
    when 'faqs' then exists (select 1 from public.faqs where id = p_id and status = 'published')
    when 'guide_categories' then true
    when 'properties' then app.property_is_public(p_id)
    else false end
$$;
drop policy visitor on public.translations;
create policy visitor on public.translations for select to anon using (status = 'published' and app.translation_is_public(entity, entity_id));
create index on public.translations (site_id, entity, locale);

revoke execute on function public.submit_property(jsonb), public.newsletter_subscribe(jsonb), public.newsletter_answer(text, uuid, boolean), public.queue_newsletters(boolean), public.tidy_forms(), public.claim_email_jobs(int, uuid, uuid, uuid), app.translation_is_public(text, uuid) from public, anon, authenticated;
grant execute on function public.submit_property(jsonb), public.newsletter_subscribe(jsonb), public.newsletter_answer(text, uuid, boolean), public.queue_newsletters(boolean), public.tidy_forms(), public.claim_email_jobs(int, uuid, uuid, uuid) to service_role;
grant execute on function app.translation_is_public(text, uuid) to anon, authenticated, service_role;

-- ───────────── The Italian website ─────────────
update public.sites set published_locales = array['en','es','fr','ru'] where id = 'italy';
-- The new menu, unless staff have already made their own.
update public.site_settings set value = jsonb_set(value, '{header}', '[{"label":"Homes","href":"/properties/"},{"label":"Locations","href":"/areas/"},{"label":"Sell my property","href":"/sell/"},{"label":"About us","href":"/about-us/"},{"label":"Blog","href":"/blog/"},{"label":"Contact us","href":"/contact-us/"}]')
where site_id = 'italy' and key = 'navigation'
  and value -> 'header' = '[{"label":"Homes","href":"/properties/"},{"label":"Areas","href":"/areas/"},{"label":"How it works","href":"/how-it-works/"},{"label":"Guides","href":"/blog/"}]'::jsonb;

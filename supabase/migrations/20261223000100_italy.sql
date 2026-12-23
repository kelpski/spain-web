-- Italy: what an Italian country home needs, vocabularies per country, places on the map, and photograph licences.
-- Additive: no column or row is removed, and Spanish homes keep exactly the values they have.

-- ───────────────────────── Homes ─────────────────────────
alter table public.properties
  add column olive_grove_area numeric(12,2) check (olive_grove_area > 0),
  add column vineyard_area numeric(12,2) check (vineyard_area > 0),
  add column woodland_area numeric(12,2) check (woodland_area > 0),
  add column olive_trees int check (olive_trees >= 0),
  add column outbuildings jsonb not null default '[]' check (jsonb_typeof(outbuildings) = 'array'),
  add column water_source text[] not null default '{}' check (water_source <@ array['mains','well','spring','tank','shared']),
  add column access_road text check (access_road in ('tarmac','gravel','track')),
  add column unpaved_metres int check (unpaved_metres >= 0),
  add column heating text[] not null default '{}' check (heating <@ array['gas','lpg','wood','heat-pump','oil','none']),
  add column listed_status text check (listed_status in ('listed','partly','not-listed','checking')),
  add column listed_note text,
  add column energy_index numeric(8,2) check (energy_index >= 0);
comment on column public.properties.land_area is 'Always square metres. The Italian website shows and accepts hectares.';

-- The database itself refuses Italian details on a home of another website.
alter table public.properties add constraint properties_italian_details check (site_id = 'italy' or (
  olive_grove_area is null and vineyard_area is null and woodland_area is null and olive_trees is null and outbuildings = '[]' and water_source = '{}'
  and access_road is null and unpaved_metres is null and heating = '{}' and listed_status is null and listed_note is null and energy_index is null));

-- One vocabulary per country.
alter table public.properties drop constraint properties_type_check, drop constraint properties_condition_check, drop constraint properties_energy_rating_check;
alter table public.properties
  add constraint properties_type_check check (case when site_id = 'italy'
    then type in ('farmhouse','villa','apartment','penthouse','townhouse','village-house','estate','new-development','land')
    else type in ('apartment','penthouse','villa','townhouse','country-house','new-development','land') end),
  add constraint properties_condition_check check (case when site_id = 'italy'
    then condition in ('new','restored','part-restored','to-restore','ruin') else condition in ('new','ready','updating','renovation') end),
  add constraint properties_energy_rating_check check (case when site_id = 'italy'
    then energy_rating in ('A4','A3','A2','A1','B','C','D','E','F','G') else energy_rating in ('A','B','C','D','E','F','G') end);

-- ───────────────────────── Features know their websites ─────────────────────────
alter table public.features add column site_ids text[] not null default '{}';
update public.features set site_ids = case when slug in ('gated','heating') then '{spain}' else '{spain,italy}' end::text[];
insert into public.features (slug, name, is_filter, sort, site_ids) values
  ('loggia','Loggia',false,20,'{italy}'),('wine-cellar','Wine cellar',false,21,'{italy}'),('bread-oven','Wood-fired bread oven',false,22,'{italy}'),
  ('exposed-beams','Exposed beams',false,23,'{italy}'),('terracotta-floors','Terracotta floors',false,24,'{italy}'),('guest-house','Separate guest house',false,25,'{italy}'),
  ('countryside-view','Open countryside view',false,26,'{italy}'),('stables','Stables',false,27,'{italy}')
on conflict (slug) do update set site_ids = array(select distinct unnest(public.features.site_ids || excluded.site_ids));

-- Staff see and add only features of websites they work on.
drop policy staff_read on public.features;
drop policy staff_add on public.features;
create policy staff_read on public.features for select to authenticated using (exists (select 1 from unnest(site_ids) s where app.can_edit(s)));
create function public.add_feature(p_site text, p_slug text, p_name text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare f public.features; begin
  if not app.can_edit(p_site) then raise exception 'Not allowed' using errcode = '42501'; end if;
  if p_slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' or btrim(p_name) = '' then raise exception 'Invalid feature'; end if;
  insert into public.features (slug, name, sort, site_ids) values (p_slug, btrim(p_name), 500, array[p_site])
    on conflict (slug) do update set site_ids = array_append(public.features.site_ids, p_site) where not p_site = any(public.features.site_ids)
    returning * into f;
  if f.slug is null then raise exception 'Feature exists' using errcode = '23505'; end if;
  return jsonb_build_object('slug', f.slug, 'name', f.name);
end $$;
create function app.feature_site_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.features f join public.properties p on p.site_id = any(f.site_ids) where f.slug = new.feature_slug and p.id = new.property_id) then
    raise exception 'Feature belongs to another website';
  end if; return new;
end $$;
create trigger guard before insert or update on public.property_features for each row execute function app.feature_site_guard();

-- ───────────────────────── Places on the map ─────────────────────────
-- Outlines are drawn from official municipal boundaries (ISTAT). Staff only tick municipalities.
alter table public.regions add column istat_code text check (istat_code ~ '^[0-9]{2}$');
alter table public.areas add column municipality_codes text[] not null default '{}';
create unique index regions_istat on public.regions (site_id, istat_code);

-- ───────────────────────── Photograph licences ─────────────────────────
alter table public.media_assets add column author text, add column source_url text check (source_url is null or source_url ~ '^https?://'),
  add column licence text, add column licence_url text check (licence_url is null or licence_url ~ '^https?://'), add column depicts text;
-- Visitors may read the licence details of photographs that are in public use, and nothing else from the library.
create function public.photo_credits(p_site text) returns table (path text, width int, height int, alt text, depicts text, author text, source_url text, licence text, licence_url text)
language sql stable security definer set search_path = '' as $$
  with used as (
    select concat_ws(' ', hero::text, content::text, seo::text) t from public.regions where site_id = p_site and status = 'published'
    union all select concat_ws(' ', hero::text, content::text, seo::text) from public.areas where site_id = p_site and status = 'published'
    union all select concat_ws(' ', content::text, seo::text) from public.pages where site_id = p_site and status = 'published'
    union all select concat_ws(' ', cover::text, body, seo::text) from public.guides where site_id = p_site and status = 'published'
    union all select image::text from public.lifestyles where site_id = p_site and status = 'published'
    union all select value::text from public.site_settings where site_id = p_site and is_public
    union all select h.path from public.property_photos h join public.properties p on p.id = h.property_id where p.site_id = p_site and p.status in ('available','reserved','sold') and p.deleted_at is null
  )
  select m.path, m.width, m.height, m.alt, m.depicts, m.author, m.source_url, m.licence, m.licence_url from public.media_assets m
  where m.site_id = p_site and coalesce(m.author, '') <> '' and exists (select 1 from used u where strpos(u.t, m.path) > 0) order by coalesce(m.depicts, m.alt)
$$;

revoke execute on function public.add_feature(text, text, text), public.photo_credits(text), app.feature_site_guard() from public, anon, authenticated;
grant execute on function public.add_feature(text, text, text) to authenticated, service_role;
grant execute on function public.photo_credits(text) to anon, authenticated, service_role;

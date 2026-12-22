-- Triggers and functions: business rules that must hold however the data is written.

create function app.touch() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
do $$ declare t text; begin
  for t in select table_name from information_schema.columns where table_schema='public' and column_name='updated_at' loop
    execute format('create trigger touch before update on public.%I for each row execute function app.touch()', t);
  end loop;
end $$;

-- Stable, unique, automatic references: ES-0001, IT-0001 …
create function app.property_before_insert() returns trigger language plpgsql security definer set search_path = '' as $$
declare s record; begin
  update public.sites set property_counter = property_counter + 1 where id = new.site_id returning reference_prefix, property_counter into s;
  new.reference := s.reference_prefix || '-' || lpad(s.property_counter::text, greatest(4, length(s.property_counter::text)), '0');
  if coalesce(new.slug,'') = '' then new.slug := 'property-' || lower(new.reference); end if;
  return new;
end $$;
create trigger a_reference before insert on public.properties for each row execute function app.property_before_insert();

create function app.property_after_insert() returns trigger language plpgsql security definer set search_path = '' as $$
begin insert into public.property_private (property_id, site_id) values (new.id, new.site_id); return new; end $$;
create trigger private_row after insert on public.properties for each row execute function app.property_after_insert();

-- What is still missing before a property may go public.
create function app.property_issues(p public.properties) returns text[] language plpgsql stable security definer set search_path = '' as $$
declare r text[] := '{}'; v public.property_private; begin
  select * into v from public.property_private where property_id = p.id;
  if btrim(p.title) = '' then r := array_append(r, 'title'); end if;
  if p.region_id is null then r := array_append(r, 'region'); end if;
  if p.area_id is null then r := array_append(r, 'area'); end if;
  if p.type is null then r := array_append(r, 'type'); end if;
  if btrim(regexp_replace(p.description, '<[^>]*>|&nbsp;', '', 'g')) = '' then r := array_append(r, 'description'); end if;
  if not exists (select 1 from public.property_photos where property_id = p.id and is_cover) then r := array_append(r, 'cover'); end if;
  if v.agency_id is null then r := array_append(r, 'agency'); end if;
  if p.energy_rating is null and not p.energy_exempt then r := array_append(r, 'energy'); end if;
  if not coalesce(v.publication_permission, false) then r := array_append(r, 'permission'); end if;
  if p.price is null and not p.price_on_request then r := array_append(r, 'price'); end if;
  return r;
end $$;
create function public.property_publication_issues(p_id uuid) returns text[] language sql stable security invoker set search_path = '' as $$
  select app.property_issues(p) from public.properties p where p.id = p_id
$$;

create function app.property_before_update() returns trigger language plpgsql security definer set search_path = '' as $$
declare issues text[]; begin
  new.reference := old.reference; new.site_id := old.site_id;
  if new.status in ('available','reserved','sold') and new.deleted_at is null then
    if old.status not in ('available','reserved','sold') or old.deleted_at is not null
       or (new.title, new.region_id, new.area_id, new.type, new.description, new.price, new.price_on_request, new.energy_rating, new.energy_exempt)
          is distinct from (old.title, old.region_id, old.area_id, old.type, old.description, old.price, old.price_on_request, old.energy_rating, old.energy_exempt) then
      issues := app.property_issues(new);
      if array_length(issues, 1) > 0 then
        raise exception 'PROPERTY_INCOMPLETE:%', array_to_string(issues, ',') using errcode = 'P0001';
      end if;
    end if;
    new.published_at := coalesce(new.published_at, now());
  end if;
  if new.status = 'sold' and old.status <> 'sold' then new.sold_at := now(); end if;
  if new.status <> 'sold' then new.sold_at := null; end if;
  if new.status in ('sold','hidden','draft') or new.deleted_at is not null then new.is_featured := false; end if;
  return new;
end $$;
create trigger b_rules before update on public.properties for each row execute function app.property_before_update();

-- New rows always start unpublished, so the checks above cannot be bypassed.
create function app.property_starts_as_draft() returns trigger language plpgsql set search_path = '' as $$
begin new.status := 'draft'; new.published_at := null; new.is_featured := false; new.cover := null; new.photo_count := 0; return new; end $$;
create trigger c_draft before insert on public.properties for each row execute function app.property_starts_as_draft();

create function app.private_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (new.agency_id is null or not new.publication_permission)
     and exists (select 1 from public.properties where id = new.property_id and status in ('available','reserved','sold') and deleted_at is null) then
    raise exception 'PROPERTY_INCOMPLETE:%', case when new.agency_id is null then 'agency' else 'permission' end using errcode = 'P0001';
  end if;
  return new;
end $$;
create trigger guard before update on public.property_private for each row execute function app.private_guard();

create function app.sync_photos() returns trigger language plpgsql security definer set search_path = '' as $$
declare pid uuid := coalesce(new.property_id, old.property_id); begin
  update public.properties set
    cover = (select jsonb_build_object('path', path, 'alt', alt, 'width', width, 'height', height, 'credit', credit) from public.property_photos where property_id = pid and is_cover),
    photo_count = (select count(*) from public.property_photos where property_id = pid)
  where id = pid;
  return null;
end $$;
create trigger sync after insert or update or delete on public.property_photos for each row execute function app.sync_photos();

create function app.sync_features() returns trigger language plpgsql security definer set search_path = '' as $$
declare pid uuid := coalesce(new.property_id, old.property_id); begin
  update public.properties set feature_slugs = coalesce((select array_agg(feature_slug order by feature_slug) from public.property_features where property_id = pid), '{}') where id = pid;
  return null;
end $$;
create trigger sync after insert or update or delete on public.property_features for each row execute function app.sync_features();
create function app.sync_lifestyles() returns trigger language plpgsql security definer set search_path = '' as $$
declare pid uuid := coalesce(new.property_id, old.property_id); begin
  update public.properties set lifestyle_slugs = coalesce((select array_agg(l.slug order by l.slug) from public.property_lifestyles pl join public.lifestyles l on l.id = pl.lifestyle_id where pl.property_id = pid), '{}') where id = pid;
  return null;
end $$;
create trigger sync after insert or update or delete on public.property_lifestyles for each row execute function app.sync_lifestyles();
create function app.lifestyle_site_guard() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select site_id from public.properties where id = new.property_id) is distinct from (select site_id from public.lifestyles where id = new.lifestyle_id) then
    raise exception 'Lifestyle belongs to another website';
  end if; return new;
end $$;
create trigger guard before insert or update on public.property_lifestyles for each row execute function app.lifestyle_site_guard();

create function app.stamp_published() returns trigger language plpgsql set search_path = '' as $$
begin if new.status = 'published' and new.published_at is null then new.published_at := now(); end if; return new; end $$;
create trigger stamp before insert or update on public.regions for each row execute function app.stamp_published();
create trigger stamp before insert or update on public.areas for each row execute function app.stamp_published();
create trigger stamp before insert or update on public.guides for each row execute function app.stamp_published();
create trigger stamp before insert or update on public.pages for each row execute function app.stamp_published();

create function app.page_revision() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.content is distinct from old.content then
    insert into public.content_revisions (entity, entity_id, content, created_by) values ('pages', old.id, old.content, auth.uid());
  end if; return new;
end $$;
create trigger revision after update on public.pages for each row execute function app.page_revision();

create function app.enquiry_activity() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.activities (enquiry_id, kind, body) values (new.id, 'created', 'Enquiry received');
  else
    if new.stage <> old.stage then
      insert into public.activities (enquiry_id, actor_id, kind, data) values (new.id, auth.uid(), 'stage', jsonb_build_object('from', old.stage, 'to', new.stage));
    end if;
    if new.assigned_to is distinct from old.assigned_to then
      insert into public.activities (enquiry_id, actor_id, kind, data) values (new.id, auth.uid(), 'assignment', jsonb_build_object('to', new.assigned_to));
    end if;
  end if; return new;
end $$;
create trigger log after insert or update on public.enquiries for each row execute function app.enquiry_activity();
create function app.introduction_activity() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.activities (enquiry_id, actor_id, kind, body, data)
    select new.enquiry_id, auth.uid(), 'introduction', 'Introduced to ' || a.name, jsonb_build_object('agency_id', a.id, 'at', new.introduced_at) from public.agencies a where a.id = new.agency_id;
  update public.enquiries set agency_id = new.agency_id, stage = case when stage in ('new','contacted') then 'sent_to_agency' else stage end where id = new.enquiry_id;
  return new;
end $$;
create trigger log after insert on public.introductions for each row execute function app.introduction_activity();

create function app.audit() returns trigger language plpgsql security definer set search_path = '' as $$
declare n jsonb := case when tg_op <> 'DELETE' then to_jsonb(new) end; o jsonb := case when tg_op <> 'INSERT' then to_jsonb(old) end; keys text[]; begin
  if tg_op = 'UPDATE' then
    select array_agg(k) into keys from jsonb_object_keys(n) k where k not in ('updated_at','cover','photo_count') and n -> k is distinct from o -> k;
    if keys is null then return null; end if;
  end if;
  -- field names only: values may be personal data
  insert into public.audit_logs (actor_id, table_name, record_id, action, changed)
  values (auth.uid(), tg_table_name, coalesce(n ->> 'id', o ->> 'id', n ->> 'property_id', o ->> 'property_id', n ->> 'deal_id', o ->> 'deal_id', n ->> 'key', o ->> 'key'), lower(tg_op), keys);
  return null;
end $$;
do $$ declare t text; begin
  foreach t in array array['properties','property_private','agencies','agency_documents','contacts','enquiries','introductions','deals','deal_financials','pages','guides','regions','areas','redirects','site_settings','profiles','user_site_access'] loop
    execute format('create trigger audit after insert or update or delete on public.%I for each row execute function app.audit()', t);
  end loop;
end $$;

-- Editors choose an agency by name without being able to read agency records.
create function public.agency_options() returns table (id uuid, site_id text, name text) language sql stable security definer set search_path = '' as $$
  select a.id, a.site_id, a.name from public.agencies a where a.status in ('active','prospect') and app.can_edit(a.site_id) order by a.name
$$;

-- One transaction: contact, enquiry, consent and both emails are saved together or not at all.
create function public.submit_enquiry(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare v_id uuid; v_contact uuid; v_site text := p ->> 'site_id'; v_prop public.properties; v_agency uuid; v_owner text; v_email text := lower(btrim(p ->> 'email')); v_consent boolean := coalesce((p ->> 'marketing_consent')::boolean, false); begin
  select id into v_id from public.enquiries where idempotency_key = (p ->> 'idempotency_key')::uuid;
  if found then return jsonb_build_object('id', v_id, 'duplicate', true); end if;
  -- the same person sending the same words twice within ten minutes
  select id into v_id from public.enquiries where site_id = v_site and lower(email) = v_email and type = p ->> 'type'
    and message = coalesce(p ->> 'message','') and property_id is not distinct from (p ->> 'property_id')::uuid
    and details = coalesce(p -> 'details', '{}') and created_at > now() - interval '10 minutes' limit 1;
  if found then return jsonb_build_object('id', v_id, 'duplicate', true); end if;
  if p ->> 'ip_hash' is not null and (select count(*) from public.enquiries where ip_hash = p ->> 'ip_hash' and created_at > now() - interval '10 minutes') >= 5 then
    raise exception 'RATE_LIMITED' using errcode = 'P0001';
  end if;
  if p ->> 'property_id' is not null then
    select * into v_prop from public.properties where id = (p ->> 'property_id')::uuid and site_id = v_site and status in ('available','reserved') and deleted_at is null;
    if not found then raise exception 'PROPERTY_UNAVAILABLE' using errcode = 'P0001'; end if;
    select agency_id into v_agency from public.property_private where property_id = v_prop.id;
  end if;
  insert into public.contacts (name, email, phone, marketing_consent, marketing_consent_at)
    values (p ->> 'name', v_email, p ->> 'phone', v_consent, case when v_consent then now() end)
    on conflict (email_normalized) do update set phone = coalesce(public.contacts.phone, excluded.phone),
      marketing_consent = public.contacts.marketing_consent or excluded.marketing_consent,
      marketing_consent_at = coalesce(public.contacts.marketing_consent_at, excluded.marketing_consent_at)
    returning id into v_contact;
  insert into public.enquiries (site_id, type, contact_id, property_id, region_id, area_id, agency_id, name, email, phone, preferred_contact, message, details, source, attribution, marketing_consent, idempotency_key, ip_hash)
    values (v_site, p ->> 'type', v_contact, v_prop.id, coalesce(v_prop.region_id, (p ->> 'region_id')::uuid), coalesce(v_prop.area_id, (p ->> 'area_id')::uuid), v_agency,
      p ->> 'name', v_email, p ->> 'phone', p ->> 'preferred_contact', coalesce(p ->> 'message',''), coalesce(p -> 'details','{}'), coalesce(p ->> 'source','direct'), coalesce(p -> 'attribution','{}'),
      v_consent, (p ->> 'idempotency_key')::uuid, p ->> 'ip_hash')
    returning id into v_id;
  if v_consent then
    insert into public.consent_records (site_id, subject, contact_id, choices, policy_version) values (v_site, 'marketing', v_contact, '{"marketing":true}', p ->> 'policy_version');
  end if;
  select value ->> 'notify_email' into v_owner from public.site_settings where site_id = v_site and key = 'notifications';
  insert into public.email_jobs (site_id, enquiry_id, template, recipient) values (v_site, v_id, 'confirmation_' || (p ->> 'type'), v_email);
  if coalesce(v_owner,'') <> '' then insert into public.email_jobs (site_id, enquiry_id, template, recipient) values (v_site, v_id, 'notification', v_owner); end if;
  return jsonb_build_object('id', v_id, 'duplicate', false);
end $$;

create function public.claim_email_jobs(p_limit int, p_enquiry uuid default null) returns setof public.email_jobs language sql security definer set search_path = '' as $$
  update public.email_jobs set status = 'sending', attempts = attempts + 1, next_attempt_at = now() + interval '10 minutes'
  where id in (select id from public.email_jobs where status in ('queued','sending') and next_attempt_at <= now() and attempts < 6 and (p_enquiry is null or enquiry_id = p_enquiry)
               order by created_at limit p_limit for update skip locked) returning *
$$;

-- Daily housekeeping: recycle bin after 30 days, then configurable retention.
create function public.run_retention() returns jsonb language plpgsql security definer set search_path = '' as $$
declare a int; b int; s record; paths text[]; begin
  select coalesce(array_agg(ph.path), '{}') into paths from public.property_photos ph join public.properties p on p.id = ph.property_id where p.deleted_at < now() - interval '30 days';
  delete from public.properties where deleted_at < now() - interval '30 days'; get diagnostics a = row_count;
  b := 0;
  for s in select site_id, nullif(value ->> 'enquiry_months','')::int m from public.site_settings where key = 'retention' loop
    if s.m > 0 then
      delete from public.enquiries e where e.site_id = s.site_id and e.updated_at < now() - make_interval(months => s.m) and e.stage in ('lost','completed')
        and not exists (select 1 from public.deals d where d.enquiry_id = e.id);
      get diagnostics b = row_count;
    end if;
  end loop;
  update public.enquiries set ip_hash = null where ip_hash is not null and created_at < now() - interval '1 day';
  delete from public.audit_logs where created_at < now() - interval '24 months';
  return jsonb_build_object('properties', a, 'enquiries', b, 'photo_paths', to_jsonb(paths));
end $$;

create function public.erase_contact(p_contact uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
  if not app.is_owner() then raise exception 'Not allowed' using errcode = '42501'; end if;
  -- deals stay as financial records but lose their link to the person
  update public.deals set title = 'Deal (buyer erased)' where contact_id = p_contact or enquiry_id in (select id from public.enquiries where contact_id = p_contact);
  delete from public.enquiries where contact_id = p_contact;
  delete from public.contacts where id = p_contact;
end $$;

-- Reporting. Invoker rights: RLS decides what each person can count.
create function public.dashboard_stats(p_site text default null) returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'active', (select count(*) from public.properties where status='available' and deleted_at is null and (p_site is null or site_id=p_site)),
    'reserved', (select count(*) from public.properties where status='reserved' and deleted_at is null and (p_site is null or site_id=p_site)),
    'sold', (select count(*) from public.properties where status='sold' and deleted_at is null and (p_site is null or site_id=p_site)),
    'drafts', (select count(*) from public.properties where status='draft' and deleted_at is null and (p_site is null or site_id=p_site)),
    'new_enquiries', (select count(*) from public.enquiries where stage='new' and (p_site is null or site_id=p_site)),
    'enquiries', (select count(*) from public.enquiries where (p_site is null or site_id=p_site)),
    'open_deals', (select count(*) from public.deals where stage not in ('completed','lost') and (p_site is null or site_id=p_site)),
    'completed_deals', (select count(*) from public.deals where stage='completed' and (p_site is null or site_id=p_site)))
$$;
create function public.business_report(p_from timestamptz, p_to timestamptz, p_site text default null) returns jsonb language sql stable security invoker set search_path = '' as $$
  with e as (select * from public.enquiries where created_at >= p_from and created_at < p_to and (p_site is null or site_id = p_site)),
  reached as (select e.id, bool_or(e.stage in ('viewing','offer','completed') or a.data ->> 'to' in ('viewing','offer','completed')) viewing, bool_or(e.stage = 'completed') done
              from e left join public.activities a on a.enquiry_id = e.id and a.kind = 'stage' group by e.id),
  d as (select d.*, f.commission, f.transaction_value, f.currency, f.payment_status from public.deals d left join public.deal_financials f on f.deal_id = d.id
        where d.stage = 'completed' and d.completed_on >= p_from::date and d.completed_on < p_to::date + 1 and (p_site is null or d.site_id = p_site))
  select jsonb_build_object(
    'total', (select count(*) from e),
    'by_day', (select coalesce(jsonb_agg(x order by x.day), '[]') from (select created_at::date as day, count(*) n from e group by 1) x),
    'by_site', (select coalesce(jsonb_agg(x order by x.n desc), '[]') from (select s.name label, count(*) n from e join public.sites s on s.id = e.site_id group by 1) x),
    'by_type', (select coalesce(jsonb_agg(x order by x.n desc), '[]') from (select type label, count(*) n from e group by 1) x),
    'by_stage', (select coalesce(jsonb_agg(x), '[]') from (select stage label, count(*) n from e group by 1) x),
    'by_source', (select coalesce(jsonb_agg(x order by x.n desc), '[]') from (select source label, count(*) n from e group by 1 order by 2 desc limit 10) x),
    'by_campaign', (select coalesce(jsonb_agg(x order by x.n desc), '[]') from (select attribution ->> 'utm_campaign' label, count(*) n from e where attribution ->> 'utm_campaign' is not null group by 1 order by 2 desc limit 10) x),
    'by_property', (select coalesce(jsonb_agg(x order by x.n desc), '[]') from (select p.reference || ' ' || p.title label, p.id, count(*) n from e join public.properties p on p.id = e.property_id group by p.id order by 3 desc limit 10) x),
    'by_region', (select coalesce(jsonb_agg(x order by x.n desc), '[]') from (select r.name label, count(*) n from e join public.regions r on r.id = e.region_id group by 1) x),
    'by_agency', (select coalesce(jsonb_agg(x order by x.n desc), '[]') from (select g.name label, count(*) n from e join public.agencies g on g.id = e.agency_id group by 1 order by 2 desc limit 10) x),
    'reached_viewing', (select count(*) from reached where viewing),
    'reached_completed', (select count(*) from reached where done),
    'completed_deals', (select count(*) from d),
    'financial', (select coalesce(jsonb_agg(x), '[]') from (select currency, sum(transaction_value) value, sum(commission) commission, sum(commission) filter (where payment_status='paid') paid from d where currency is not null group by 1) x))
$$;

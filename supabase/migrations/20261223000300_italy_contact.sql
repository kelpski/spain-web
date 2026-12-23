-- The Italian website's own contact details, given by the owner on 23 December 2026. Anything already filled in by staff is kept.
update public.site_settings set value = value
  || case when coalesce(value->>'email', '') = '' then '{"email":"info@buypropertyinitaly.eu"}'::jsonb else '{}'::jsonb end
  || case when coalesce(value->>'whatsapp', '') = '' then '{"whatsapp":"+371 28 272 328"}'::jsonb else '{}'::jsonb end
where site_id = 'italy' and key = 'contact';

-- Default deny, then grant exactly what each role needs.
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;
grant usage on schema public to anon, authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

-- Visitors: published, non-confidential rows only.
grant select (id, name, country, currency, default_locale, published_locales, is_live) on public.sites to anon;
grant select on public.site_domains, public.site_settings, public.regions, public.areas, public.properties, public.property_photos, public.property_media,
  public.features, public.property_features, public.lifestyles, public.property_lifestyles, public.guide_categories, public.faqs, public.redirects, public.translations to anon;
grant select (id, site_id, slug, title, kind, status, content, seo, published_at, updated_at) on public.pages to anon; -- never draft_content
grant select (id, site_id, slug, title, excerpt, body, cover, category_id, author, is_featured, region_id, area_ids, status, requires_review, review_status, reviewed_by, reviewed_on, seo, published_at, created_at, updated_at) on public.guides to anon;

create function app.property_is_public(p uuid) returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.properties where id = p and status in ('available','reserved','sold') and deleted_at is null)
$$;
create function app.property_site(p uuid) returns text language sql stable security definer set search_path = '' as $$
  select site_id from public.properties where id = p
$$;

create policy visitor on public.sites for select to anon using (true);
create policy visitor on public.site_domains for select to anon using (true);
create policy visitor on public.site_settings for select to anon using (is_public);
create policy visitor on public.regions for select to anon using (status = 'published');
create policy visitor on public.areas for select to anon using (status = 'published');
create policy visitor on public.properties for select to anon using (status in ('available','reserved','sold') and deleted_at is null);
create policy visitor on public.property_photos for select to anon using (app.property_is_public(property_id));
create policy visitor on public.property_media for select to anon using (is_approved and app.property_is_public(property_id));
create policy visitor on public.features for select to anon using (true);
create policy visitor on public.property_features for select to anon using (app.property_is_public(property_id));
create policy visitor on public.lifestyles for select to anon using (status = 'published');
create policy visitor on public.property_lifestyles for select to anon using (app.property_is_public(property_id));
create policy visitor on public.pages for select to anon using (status = 'published');
create policy visitor on public.guide_categories for select to anon using (true);
create policy visitor on public.guides for select to anon using (status = 'published');
create policy visitor on public.faqs for select to anon using (status = 'published');
create policy visitor on public.redirects for select to anon using (is_active);
create policy visitor on public.translations for select to anon using (status = 'published');

-- Editors (their websites) and the Owner: listings and public content.
do $$ declare t text; begin
  foreach t in array array['regions','areas','properties','property_private','lifestyles','pages','guide_categories','guides','faqs','translations','media_assets','redirects'] loop
    execute format('create policy staff on public.%I for all to authenticated using (app.can_edit(site_id)) with check (app.can_edit(site_id))', t);
  end loop;
  foreach t in array array['property_photos','property_media','property_features','property_lifestyles'] loop
    execute format('create policy staff on public.%I for all to authenticated using (app.can_edit(app.property_site(property_id))) with check (app.can_edit(app.property_site(property_id)))', t);
  end loop;
  -- Owner only.
  foreach t in array array['agencies','agency_contacts','agency_documents','contacts','enquiries','activities','reminders','introductions','deals','deal_financials',
                           'email_jobs','consent_records','audit_logs','site_domains','user_site_access'] loop
    execute format('create policy owner on public.%I for all to authenticated using ((select app.is_owner())) with check ((select app.is_owner()))', t);
  end loop;
end $$;
create policy staff_read on public.sites for select to authenticated using (app.can_edit(id));
create policy owner_write on public.sites for update to authenticated using ((select app.is_owner())) with check ((select app.is_owner()));
create policy staff_read on public.features for select to authenticated using ((select app.is_staff()));
create policy staff_add on public.features for insert to authenticated with check ((select app.is_staff()));
create policy owner on public.features for all to authenticated using ((select app.is_owner())) with check ((select app.is_owner()));
create policy staff_read on public.site_settings for select to authenticated using (is_public and app.can_edit(site_id));
create policy owner on public.site_settings for all to authenticated using ((select app.is_owner())) with check ((select app.is_owner()));
create policy revisions on public.content_revisions for select to authenticated using (exists (select 1 from public.pages p where p.id = entity_id));
-- Everyone signed in reads their own profile (needed to know who still has to set up two-factor).
create policy self on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy self_sites on public.user_site_access for select to authenticated using (user_id = (select auth.uid()));
create policy owner on public.profiles for all to authenticated using ((select app.is_owner())) with check ((select app.is_owner()));
-- History is append-only, for everyone.
revoke insert, update, delete on public.audit_logs, public.content_revisions, public.consent_records from authenticated;
revoke update, delete on public.activities from authenticated;

-- Functions: nothing callable by default.
revoke execute on all functions in schema public from public, anon, authenticated;
revoke execute on all functions in schema app from public, anon, authenticated;
grant execute on function app.is_owner(), app.is_staff(), app.can_edit(text), app.property_is_public(uuid), app.property_site(uuid) to anon, authenticated, service_role;
grant execute on function app.property_issues(public.properties) to authenticated, service_role;
grant execute on function public.property_publication_issues(uuid), public.agency_options(), public.erase_contact(uuid),
  public.dashboard_stats(text), public.business_report(timestamptz, timestamptz, text) to authenticated;
grant execute on all functions in schema public to service_role;

-- Storage: public delivery bucket, plus two private ones reached only through short-lived signed URLs made on the server.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('media', 'media', true, 20971520, array['image/webp','image/jpeg','image/png','application/pdf']),
  ('uploads', 'uploads', false, 31457280, array['image/jpeg','image/png','image/webp','application/pdf']),
  ('documents', 'documents', false, 31457280, array['application/pdf','image/jpeg','image/png','application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do nothing;

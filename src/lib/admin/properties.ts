"use server";
import { refresh as reload } from "next/cache"; // sends the updated page back together with the answer
import { redirect } from "next/navigation";
import { z } from "zod";
import { slugify } from "../format";
import { cleanHtml } from "../sanitize";
import { serviceClient } from "../supabase/service";
import { mediaUsage } from "./media";
import { issuesOf, PRIVATE_KEYS, propertyInputFor } from "./property-input";
import { fail, type Result } from "./result";
import { requireStaff } from "./session";
import { moveUrl, refresh, type Db } from "./shared";
import type { Json, Photo } from "../types";

const LIVE = ["available", "reserved", "sold"];
async function own(id: string) {
  const s = await requireStaff();
  const { data } = await s.db.from("properties").select("*").eq("id", id).maybeSingle();
  if (!data) throw new Error("This property isn't available to your account.");
  return { ...s, p: data as Json };
}
export async function createProperty(site: string) {
  const s = await requireStaff();
  const { data, error } = await s.db.from("properties").insert({ site_id: site, slug: "" }).select("id").single();
  if (error) return fail(error);
  redirect(`/admin/properties/${data.id}/`);
}
async function syncLinks(db: Db, table: "property_features" | "property_lifestyles", col: string, id: string, want: string[]) {
  const { data } = await db.from(table).select(col).eq("property_id", id);
  const have = ((data ?? []) as unknown as Record<string, string>[]).map((x) => x[col]);
  const add = want.filter((x) => !have.includes(x)), drop = have.filter((x) => !want.includes(x));
  if (add.length) { const r = await db.from(table).insert(add.map((x) => ({ property_id: id, [col]: x }))); if (r.error) return r.error; }
  if (drop.length) { const r = await db.from(table).delete().eq("property_id", id).in(col, drop); if (r.error) return r.error; }
  return null;
}
export async function saveProperty(id: string, input: unknown): Promise<Result<{ slug: string; issues: string[] }>> {
  const { db, p } = await own(id), v = propertyInputFor(p.site_id).safeParse(input);
  if (!v.success) return { ok: false, error: "Some fields need attention. They are marked below.", fields: issuesOf(v.error) };
  const { features, lifestyles, ...all } = v.data, pub: Json = {}, priv: Json = {};
  for (const [k, x] of Object.entries(all)) (PRIVATE_KEYS.includes(k) ? priv : pub)[k] = x;
  pub.description = cleanHtml(pub.description);
  if (pub.price_on_request) pub.price = null;
  if (pub.energy_exempt) { pub.energy_rating = null; if (p.site_id === "italy") pub.energy_index = null; }
  if (pub.seo) pub.seo = { ...p.seo, ...pub.seo };
  // Until a home has been published its address follows the title. The reference keeps it unique.
  if (!p.published_at && !pub.slug && pub.title) pub.slug = `${slugify(pub.title)}-${p.reference.toLowerCase()}`;
  if (!pub.slug) delete pub.slug;
  const a = await db.from("property_private").update(priv).eq("property_id", id); if (a.error) return fail(a.error);
  const b = await db.from("properties").update(pub).eq("id", id).select("slug").single(); if (b.error) return fail(b.error);
  const c = (await syncLinks(db, "property_features", "feature_slug", id, features)) ?? (await syncLinks(db, "property_lifestyles", "lifestyle_id", id, lifestyles)); if (c) return fail(c);
  if (p.published_at && b.data.slug !== p.slug) await moveUrl(db, p.site_id, `/en/properties/${p.slug}/`, `/en/properties/${b.data.slug}/`);
  if (LIVE.includes(p.status)) refresh(p.site_id);
  const { data: issues } = await db.rpc("property_publication_issues", { p_id: id });
  return { ok: true, slug: b.data.slug, issues: (issues ?? []) as string[] };
}
export async function setStatus(id: string, status: "draft" | "available" | "reserved" | "sold" | "hidden"): Promise<Result> {
  const { db, p } = await own(id);
  // Imported homes still carry a neutral address when they are published for the first time.
  const slug = !p.published_at && p.title && p.slug === `property-${p.reference.toLowerCase()}` ? { slug: `${slugify(p.title)}-${p.reference.toLowerCase()}` } : {};
  const { error } = await db.from("properties").update({ status, ...slug }).eq("id", id); if (error) return fail(error);
  refresh(p.site_id);
  reload(); return { ok: true, message: { draft: "Moved back to drafts", available: LIVE.includes(p.status) ? "Marked as available" : "Published", reserved: "Marked as reserved", sold: "Marked as sold", hidden: "Hidden from the website" }[status] };
}
export async function setFeatured(id: string, on: boolean): Promise<Result> {
  const { db, p } = await own(id);
  if (on && !["available", "reserved"].includes(p.status)) return { ok: false, error: "Only published homes can be featured." };
  const { data } = await db.from("properties").select("featured_order").eq("site_id", p.site_id).eq("is_featured", true).order("featured_order", { ascending: false }).limit(1);
  const { error } = await db.from("properties").update({ is_featured: on, ...(on ? { featured_order: (data?.[0]?.featured_order ?? 0) + 1 } : {}) }).eq("id", id); if (error) return fail(error);
  refresh(p.site_id); reload(); return { ok: true, message: on ? "Featured on the homepage" : "No longer featured" };
}
export async function trashProperty(id: string): Promise<Result> {
  const { db, p } = await own(id), { error } = await db.from("properties").update({ deleted_at: new Date().toISOString(), status: "hidden" }).eq("id", id); if (error) return fail(error);
  refresh(p.site_id); reload(); return { ok: true, message: "Moved to the recycle bin. You can restore it for 30 days." };
}
export async function restoreProperty(id: string): Promise<Result> {
  const { db } = await own(id), { error } = await db.from("properties").update({ deleted_at: null, status: "draft" }).eq("id", id);
  if (error) return fail(error); reload(); return { ok: true, message: "Restored as a draft" };
}
export async function destroyProperty(id: string): Promise<Result> {
  const s = await own(id); if (!s.isOwner) return fail({ message: "", code: "42501" });
  if (!s.p.deleted_at) return { ok: false, error: "Move it to the recycle bin first." };
  const { data: photos } = await s.db.from("property_photos").select("path").eq("property_id", id);
  const { error } = await s.db.from("properties").delete().eq("id", id); if (error) return fail(error);
  await dropFiles((photos ?? []).map((x) => x.path)); reload(); return { ok: true, message: "Deleted for good" };
}
/** Removes stored files only when nothing else shows them. */
async function dropFiles(paths: string[]) {
  if (!paths.length) return;
  const used = await mediaUsage(paths), free = paths.filter((x) => !used.has(x)); if (!free.length) return;
  const svc = serviceClient(); await svc.from("media_assets").delete().in("path", free); await svc.storage.from("media").remove(free);
}
export async function duplicateProperty(id: string): Promise<Result> {
  const { db, p } = await own(id);
  const { id: _i, reference: _r, slug: _s, status: _st, published_at: _p, sold_at: _so, deleted_at: _d, created_at: _c, updated_at: _u, cover: _co, photo_count: _pc, feature_slugs, lifestyle_slugs: _l, is_featured: _f, featured_order: _fo, ...rest } = p;
  void [_i, _r, _s, _st, _p, _so, _d, _c, _u, _co, _pc, _l, _f, _fo];
  const n = await db.from("properties").insert({ ...rest, slug: "", title: `${p.title} (copy)` }).select("id").single(); if (n.error) return fail(n.error);
  const [priv, photos, lif] = await Promise.all([db.from("property_private").select("agency_id,agency_reference,asking_price,exact_address,exact_lat,exact_lng,internal_notes").eq("property_id", id).single(), db.from("property_photos").select("path,alt,caption,credit,width,height,position,is_cover").eq("property_id", id), db.from("property_lifestyles").select("lifestyle_id").eq("property_id", id)]);
  // Permission is given for one listing, so a copy needs its own confirmation.
  const jobs = [db.from("property_private").update(priv.data ?? {}).eq("property_id", n.data.id)];
  if (photos.data?.length) jobs.push(db.from("property_photos").insert(photos.data.map((x) => ({ ...x, property_id: n.data.id }))) as never);
  if (feature_slugs.length) jobs.push(db.from("property_features").insert(feature_slugs.map((f: string) => ({ property_id: n.data.id, feature_slug: f }))) as never);
  if (lif.data?.length) jobs.push(db.from("property_lifestyles").insert(lif.data.map((x) => ({ ...x, property_id: n.data.id }))) as never);
  const bad = (await Promise.all(jobs)).find((r) => r.error); if (bad?.error) return fail(bad.error);
  redirect(`/admin/properties/${n.data.id}/`);
}
export async function addFeature(site: string, name: string): Promise<Result<{ feature: { slug: string; name: string } }>> {
  const s = await requireStaff(), n = name.trim().slice(0, 60), slug = slugify(n); if (!slug) return { ok: false, error: "Enter a name for the feature." };
  const { data, error } = await s.db.rpc("add_feature", { p_site: site, p_slug: slug, p_name: n }); if (error) return error.code === "23505" ? { ok: false, error: "That feature is already in the list." } : fail(error);
  refresh("shared"); return { ok: true, feature: data as { slug: string; name: string } };
}
export async function orderPhotos(id: string, ids: string[]): Promise<Result> {
  const { db, p } = await own(id);
  const r = await Promise.all(ids.slice(0, 100).map((x, i) => db.from("property_photos").update({ position: i }).eq("id", x).eq("property_id", id)));
  const bad = r.find((x) => x.error); if (bad?.error) return fail(bad.error);
  refresh(p.site_id); return { ok: true };
}
export async function setCover(id: string, photo: string): Promise<Result> {
  const { db, p } = await own(id);
  const a = await db.from("property_photos").update({ is_cover: false }).eq("property_id", id).eq("is_cover", true); if (a.error) return fail(a.error);
  const b = await db.from("property_photos").update({ is_cover: true }).eq("property_id", id).eq("id", photo); if (b.error) return fail(b.error);
  refresh(p.site_id); reload(); return { ok: true, message: "Cover photograph changed" };
}
export async function describePhoto(id: string, photo: string, alt: string): Promise<Result> {
  const { db, p } = await own(id), { data, error } = await db.from("property_photos").update({ alt: alt.trim().slice(0, 300) }).eq("property_id", id).eq("id", photo).select("path,alt").single(); if (error) return fail(error);
  await db.from("media_assets").update({ alt: data.alt }).eq("path", data.path);
  refresh(p.site_id); return { ok: true };
}
export async function removePhoto(id: string, photo: string): Promise<Result<{ cover: string | null }>> {
  const { db, p } = await own(id), { data } = await db.from("property_photos").select("*").eq("property_id", id).order("position"), all = (data ?? []) as Photo[], x = all.find((y) => y.id === photo);
  if (!x) return { ok: true, cover: null };
  const next = all.find((y) => y.id !== photo);
  if (!next && LIVE.includes(p.status)) return { ok: false, error: "A published home needs at least one photograph. Add another before removing this one." };
  const { error } = await db.from("property_photos").delete().eq("id", photo); if (error) return fail(error);
  if (x.is_cover && next) await db.from("property_photos").update({ is_cover: true }).eq("id", next.id);
  await dropFiles([x.path]); refresh(p.site_id); return { ok: true, cover: x.is_cover ? (next?.id ?? null) : null };
}
const mediaInput = z.object({ kind: z.enum(["floor_plan", "video", "tour", "document"]), title: z.string().trim().max(120).default(""), path: z.string().nullish(), url: z.string().trim().nullish(), width: z.number().nullish(), height: z.number().nullish() })
  .refine((m) => !!m.path !== !!m.url && (!m.url || /^https:\/\/\S+\.\S+/.test(m.url)), "Enter a full link that starts with https://");
export async function addMedia(id: string, input: unknown): Promise<Result> {
  const { db, p } = await own(id), v = mediaInput.safeParse(input); if (!v.success) return { ok: false, error: v.error.issues[0].message };
  const { error } = await db.from("property_media").insert({ ...v.data, path: v.data.path || null, url: v.data.url || null, property_id: id, is_approved: true }); if (error) return fail(error);
  refresh(p.site_id); reload(); return { ok: true, message: "Added" };
}
export async function changeMedia(id: string, media: string, change: { is_approved?: boolean; remove?: boolean }): Promise<Result> {
  const { db, p } = await own(id), q = db.from("property_media");
  const { error } = change.remove ? await q.delete().eq("id", media).eq("property_id", id) : await q.update({ is_approved: !!change.is_approved }).eq("id", media).eq("property_id", id); if (error) return fail(error);
  refresh(p.site_id); reload(); return { ok: true, message: change.remove ? "Removed" : change.is_approved ? "Shown on the website" : "Hidden from the website" };
}

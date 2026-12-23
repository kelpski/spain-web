"use server";
import { z } from "zod";
import { LEGAL, placeFields, schemasFor, type FieldDef } from "../content-schema";
import { plainText, slugify } from "../format";
import { cleanHtml } from "../sanitize";
import { issuesOf } from "./property-input";
import { middleOf } from "../geo/italy-shapes";
import { fail, type Result } from "./result";
import { requireOwner, requireStaff } from "./session";
import { moveUrl, refresh, type Db } from "./shared";
import type { Json } from "../types";

const image = z.object({ path: z.string().regex(/^[\w./-]+$/).max(300), alt: z.string().max(300).default(""), width: z.number().int().positive(), height: z.number().int().positive(), credit: z.string().max(200).nullish() }).nullish().transform((v) => v ?? null);
const slug = z.string().trim().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens").max(100);
const seo = z.object({ title: z.string().trim().max(120).optional(), description: z.string().trim().max(320).optional() }).default({});
const uuid = z.union([z.uuid(), z.literal(""), z.null()]).optional().transform((v) => v || null);
const coord = z.union([z.number(), z.string(), z.null()]).optional().transform((v, c) => { if (v == null || v === "") return null; const n = Number(String(v).replace(",", ".")); if (Number.isNaN(n) || Math.abs(n) > 180) c.addIssue({ code: "custom", message: "Enter a coordinate such as 39.57" }); return n; });
const bad = (e: z.ZodError): Extract<Result, { ok: false }> => ({ ok: false, error: "Some fields need attention.", fields: issuesOf(e) });
/** Keeps only the fields a page is known to have, and cleans formatted text. */
function tidy(fields: FieldDef[], v: Json): Json {
  const o: Json = {};
  for (const f of fields) { const x = v?.[f.key]; if (x === undefined) continue;
    o[f.key] = f.kind === "richtext" ? cleanHtml(String(x ?? "")) : f.kind === "image" ? (image.safeParse(x).data ?? null) : f.kind === "list" ? (Array.isArray(x) ? x : []).slice(0, f.max ?? 20).map((i) => tidy(f.fields, i)) : String(x ?? "").slice(0, 5000); }
  return o;
}

/* Regions and areas */
const place = z.object({ site_id: z.string().optional(), region_id: uuid, name: z.string().trim().min(1, "Enter a name").max(80), slug: z.string().trim().optional(), summary: z.string().trim().max(200).optional(), status: z.enum(["draft", "published"]).default("draft"), lat: coord, lng: coord, sort: z.coerce.number().int().min(0).max(999).default(0), municipality_codes: z.array(z.string().regex(/^\d{6}$/)).max(1600).optional(), hero: image, content: z.record(z.string(), z.any()).default({}), seo });
export async function savePlace(kind: "region" | "area", id: string | null, v: Json): Promise<Result<{ id?: string }>> {
  const { db } = await requireStaff(), p = place.safeParse(v); if (!p.success) return bad(p.error);
  const table = kind === "region" ? "regions" : "areas", { site_id, region_id, summary, municipality_codes, slug: s, ...d } = p.data, own = slug.safeParse(s || slugify(d.name)); if (!own.success) return bad(own.error);
  const { data: old } = id ? await db.from(table).select("*").eq("id", id).maybeSingle() : { data: null }; if (id && !old) return fail({ message: "", code: "42501" });
  const site = (old?.site_id ?? site_id) as string, italy = site === "italy"; d.content = tidy(placeFields(site, kind), d.content);
  const row: Json = { ...d, slug: own.data, ...(kind === "area" ? { summary: summary ?? "" } : {}), ...(kind === "area" && italy && municipality_codes ? { municipality_codes } : {}) };
  // An Italian area that was drawn on the map doesn't need coordinates typed in.
  if (kind === "area" && italy && municipality_codes?.length && (row.lat == null || row.lng == null)) { const c = await middleOf(municipality_codes); if (c) { row.lat = c.lat; row.lng = c.lng; } }
  if (kind === "area" && !region_id) return { ok: false, error: "Choose the region this area belongs to." };
  if (!id || !old) { const r = await db.from(table).insert({ ...row, site_id, ...(kind === "area" ? { region_id } : {}) }).select("id").single(); if (r.error) return fail(r.error); refresh(site_id!); return { ok: true, id: r.data.id, message: "Added" }; }
  if (!italy && row.status === "published" && kind === "area" && plainText(Object.values(row.content).filter((x) => typeof x === "string").join(" ")).split(" ").length < 60) return { ok: false, error: "Write a little more about this area before publishing it. Thin pages don't help visitors, and search engines ignore them." };
  const r = await db.from(table).update(row).eq("id", id); if (r.error) return fail(r.error);
  if (old.published_at && old.slug !== row.slug) {
    if (kind === "area") { const { data: g } = await db.from("regions").select("slug").eq("id", old.region_id).single(); await moveUrl(db, old.site_id, `/en/${g!.slug}/${old.slug}/`, `/en/${g!.slug}/${row.slug}/`); }
    else { await moveUrl(db, old.site_id, `/en/${old.slug}/`, `/en/${row.slug}/`); const { data: l } = await db.from("areas").select("slug").eq("region_id", id); for (const a of l ?? []) await moveUrl(db, old.site_id, `/en/${old.slug}/${a.slug}/`, `/en/${row.slug}/${a.slug}/`); }
  }
  refresh(old.site_id); return { ok: true, message: row.status === "published" ? "Saved and live" : "Saved as a draft" };
}
export async function deletePlace(kind: "region" | "area", id: string): Promise<Result> {
  const { db } = await requireStaff(); if (kind === "region") { const { data: r } = await db.from("regions").select("istat_code").eq("id", id).maybeSingle(); if (r?.istat_code) return { ok: false, error: "The regions of Italy are fixed. Switch this one off instead." }; }
  const { data, error } = await db.from(kind === "region" ? "regions" : "areas").delete().eq("id", id).select("site_id").maybeSingle(); if (error) return error.code === "23503" ? { ok: false, error: "Properties, enquiries or areas still use this place. Set it to draft instead." } : fail(error); if (!data) return fail({ message: "", code: "42501" });
  refresh(data.site_id); return { ok: true, message: "Deleted" };
}

/* Guides */
const guide = z.object({ site_id: z.string().optional(), title: z.string().trim().min(1, "Enter a title").max(140), slug: z.string().trim().optional(), excerpt: z.string().trim().max(300, "Keep this under 300 characters").default(""), body: z.string().max(200000).default(""), cover: image, category_id: uuid, author: z.string().trim().max(100).nullish().transform((v) => v || null), is_featured: z.boolean().default(false), region_id: uuid, area_ids: z.array(z.uuid()).default([]), requires_review: z.boolean().default(false), review_status: z.enum(["pending", "approved"]).default("pending"), reviewed_by: z.string().trim().max(120).nullish().transform((v) => v || null), reviewed_on: z.string().nullish().transform((v) => v || null), status: z.enum(["draft", "published"]).default("draft"), seo });
export async function saveGuide(id: string | null, v: Json): Promise<Result<{ id?: string }>> {
  const { db } = await requireStaff(), p = guide.safeParse(v); if (!p.success) return bad(p.error);
  const { site_id, slug: s, ...d } = p.data, own = slug.safeParse(s || slugify(d.title)); if (!own.success) return bad(own.error); const row = { ...d, slug: own.data, body: cleanHtml(d.body) };
  if (row.status === "published" && plainText(row.body).length < 200) return { ok: false, error: "This guide is too short to publish. Write at least 200 characters." };
  if (!id) { const r = await db.from("guides").insert({ ...row, site_id }).select("id").single(); if (r.error) return fail(r.error); refresh(site_id!); return { ok: true, id: r.data.id, message: "Guide added" }; }
  const { data: old } = await db.from("guides").select("site_id,slug,published_at").eq("id", id).maybeSingle(); if (!old) return fail({ message: "", code: "42501" });
  const r = await db.from("guides").update(row).eq("id", id); if (r.error) return fail(r.error); if (old.published_at && old.slug !== row.slug) await moveUrl(db, old.site_id, `/en/blog/${old.slug}/`, `/en/blog/${row.slug}/`);
  refresh(old.site_id); return { ok: true, message: row.status === "published" ? "Saved and live" : "Saved as a draft" };
}
export async function deleteGuide(id: string): Promise<Result> { const { db } = await requireStaff(), { data, error } = await db.from("guides").delete().eq("id", id).select("site_id").maybeSingle(); if (error || !data) return fail(error ?? { message: "", code: "42501" }); refresh(data.site_id); return { ok: true, message: "Guide deleted" }; }
export async function saveCategory(site: string, id: string | null, v: Json): Promise<Result> {
  const { db } = await requireStaff(), name = String(v.name ?? "").trim().slice(0, 60); if (!name) return { ok: false, error: "Enter a name." };
  const { error } = id ? await db.from("guide_categories").update({ name }).eq("id", id) : await db.from("guide_categories").insert({ site_id: site, name, slug: slugify(name), sort: 99 }); if (error) return fail(error); refresh(site); return { ok: true, message: "Category saved" };
}
export async function deleteCategory(site: string, id: string): Promise<Result> { const { db } = await requireStaff(), { error } = await db.from("guide_categories").delete().eq("id", id); if (error) return error.code === "23503" ? { ok: false, error: "Guides still use this category. Move them first." } : fail(error); refresh(site); return { ok: true, message: "Category deleted" }; }

/* Pages: edits wait in a draft until they are published. Earlier versions are kept by the database. */
async function page(db: Db, site: string, s: string) { const { data } = await db.from("pages").select("*").eq("site_id", site).eq("slug", s).maybeSingle(); return data as Json | null; }
const clean = (site: string, s: string, v: Json) => { const o: Json = {}; for (const g of schemasFor(site)[s].groups) o[g.key] = tidy(g.fields, v?.[g.key] ?? {}); return o; };
export async function saveDraft(site: string, s: string, v: Json): Promise<Result> {
  const { db } = await requireStaff(); if (!Object.hasOwn(schemasFor(site), s)) return { ok: false, error: "This page can't be edited." }; const p = await page(db, site, s), draft_content = clean(site, s, v);
  const r = p ? await db.from("pages").update({ draft_content }).eq("id", p.id).select("id") : await db.from("pages").insert({ site_id: site, slug: s, title: schemasFor(site)[s].title, kind: LEGAL.includes(s) ? "legal" : "page", draft_content }).select("id");
  return r.error ? fail(r.error) : !r.data?.length ? fail({ message: "", code: "42501" }) : { ok: true };
}
export async function publishPage(site: string, s: string, v: Json, meta: Json): Promise<Result> {
  const { db } = await requireStaff(), saved = await saveDraft(site, s, v); if (!saved.ok) return saved; const p = (await page(db, site, s))!, content = clean(site, s, v), m = seo.safeParse(meta); if (!m.success) return { ok: false, error: "The search engine texts are too long." };
  if (LEGAL.includes(s) && plainText(content.main?.body ?? "").length < 100) return { ok: false, error: "Paste the approved legal text before publishing this page." };
  const { error } = await db.from("pages").update({ content, draft_content: null, status: "published", seo: { ...p.seo, ...m.data } }).eq("id", p.id); if (error) return fail(error); refresh(site); return { ok: true, message: "Published" };
}
export async function discardDraft(site: string, s: string): Promise<Result> { const { db } = await requireStaff(), { error } = await db.from("pages").update({ draft_content: null }).eq("site_id", site).eq("slug", s); return error ? fail(error) : { ok: true, message: "Draft discarded" }; }
export async function unpublishPage(site: string, s: string): Promise<Result> { const { db } = await requireStaff(); if (!LEGAL.includes(s)) return { ok: false, error: "This page is part of the website's structure and stays published." }; const { error } = await db.from("pages").update({ status: "draft" }).eq("site_id", site).eq("slug", s); if (error) return fail(error); refresh(site); return { ok: true, message: "Taken offline" }; }
export async function restoreRevision(site: string, s: string, revision: string): Promise<Result> {
  const { db } = await requireStaff(), p = await page(db, site, s), { data } = await db.from("content_revisions").select("content").eq("id", revision).eq("entity_id", p?.id).maybeSingle(); if (!p || !data) return { ok: false, error: "This version isn't available any more." };
  const { error } = await db.from("pages").update({ draft_content: data.content }).eq("id", p.id); return error ? fail(error) : { ok: true, message: "Earlier version loaded as a draft. Publish it to make it live." };
}
export async function saveFaq(site: string, id: string | null, v: Json): Promise<Result> {
  const { db } = await requireStaff(), p = z.object({ placement: z.string().trim().min(1, "Choose where it appears").max(60), question: z.string().trim().min(1, "Write the question").max(300), answer: z.string().trim().min(1, "Write the answer").max(5000), status: z.enum(["draft", "published"]).default("published"), sort: z.coerce.number().int().default(0) }).safeParse(v); if (!p.success) return bad(p.error);
  const { error } = id ? await db.from("faqs").update(p.data).eq("id", id) : await db.from("faqs").insert({ ...p.data, site_id: site }); if (error) return fail(error); refresh(site); return { ok: true, message: "Question saved" };
}
export async function deleteFaq(site: string, id: string): Promise<Result> { const { db } = await requireStaff(), { error } = await db.from("faqs").delete().eq("id", id); if (error) return fail(error); refresh(site); return { ok: true, message: "Question deleted" }; }
export async function saveLifestyle(site: string, id: string, v: Json): Promise<Result> {
  const { db } = await requireStaff(), p = z.object({ name: z.string().trim().min(1, "Enter a name").max(60), description: z.string().trim().max(200).default(""), status: z.enum(["draft", "published"]).default("published"), image }).safeParse(v); if (!p.success) return bad(p.error);
  const { error } = await db.from("lifestyles").update(p.data).eq("id", id); if (error) return fail(error); refresh(site); return { ok: true, message: "Collection saved" };
}

/* Redirects */
const path = z.string().trim().transform((s) => { let x = s.replace(/^https?:\/\/[^/]+/, "").split(/[?#]/)[0].toLowerCase(); if (!x.startsWith("/")) x = `/${x}`; return x.endsWith("/") || /\.[a-z0-9]{2,5}$/.test(x) ? x : `${x}/`; });
export async function saveRedirect(id: string | null, v: Json): Promise<Result> {
  const { db } = await requireStaff(), p = z.object({ site_id: z.string().min(1, "Choose a website"), source: z.string().trim().min(1, "Enter the old address").pipe(path), target: z.string().trim().optional(), status_code: z.coerce.number().refine((n) => [301, 302, 410].includes(n)), match: z.enum(["exact", "prefix"]).default("exact"), note: z.string().trim().max(300).nullish().transform((x) => x || null), is_active: z.boolean().default(true) }).safeParse(v); if (!p.success) return bad(p.error);
  const d = p.data, target = d.status_code === 410 ? null : !d.target ? "" : /^https:\/\//.test(d.target) ? d.target : path.parse(d.target); if (target === "") return { ok: false, error: "Enter the new address.", fields: { target: "Enter the new address" } };
  if (d.source === target) return { ok: false, error: "The old and the new address are the same." }; if (/^\/(admin|api|_next)\//.test(d.source) || ["/", "/en/"].includes(d.source)) return { ok: false, error: "This address can't be redirected." };
  const { data: all } = await db.from("redirects").select("id,source,target").eq("site_id", d.site_id), seen = new Set([d.source]); let at: string | null = target; while (at) { if (seen.has(at)) return { ok: false, error: "This would send visitors in a circle. Check the new address." }; seen.add(at); at = all?.find((r) => r.id !== id && r.source === at)?.target ?? null; }
  const row = { ...d, target }, { error } = id ? await db.from("redirects").update({ ...row, site_id: undefined }).eq("id", id) : await db.from("redirects").insert(row); if (error) return fail(error); refresh(d.site_id); return { ok: true, message: "Redirect saved. It works within a minute." };
}
export async function deleteRedirect(id: string): Promise<Result> { const { db } = await requireStaff(), { data, error } = await db.from("redirects").delete().eq("id", id).select("site_id").maybeSingle(); if (error || !data) return fail(error ?? { message: "", code: "42501" }); refresh(data.site_id); return { ok: true, message: "Redirect deleted" }; }

/* Settings: owners only, checked again by the database */
const mail = z.union([z.literal(""), z.string().trim().pipe(z.email("Enter an email address like name@example.com"))]).default(""), t = (n = 200) => z.string().trim().max(n).default(""), web = z.union([z.literal(""), z.string().trim().regex(/^https:\/\/\S+\.\S+$/, "Enter a full link that starts with https://")]).default("");
const SETTINGS: Record<string, z.ZodType<Json>> = {
  contact: z.object({ email: mail, phone: t(40), whatsapp: t(40), person_name: t(100), person_role: t(100), person_bio: t(800), person_photo: image }), company: z.object({ legal_name: t(), registration: t(), vat: t(), address: t(400) }), notifications: z.object({ notify_email: mail, from_email: mail, reply_to: mail }),
  social: z.object({ accounts: z.array(z.object({ label: t(60), url: web })).max(10).default([]).transform((l) => l.filter((x) => x.label && x.url)) }), sharing: z.object({ title: t(120), description: t(320), image }), retention: z.object({ enquiry_months: z.union([z.literal(""), z.coerce.number().int().min(1, "At least 1 month").max(240)]).default("").transform(String) }), analytics: z.object({ dashboard_url: web }),
  navigation: z.object({ header: z.array(z.object({ label: t(40), href: z.string().trim().max(200).regex(/^\/([a-z0-9-]+\/)*$/, "Use addresses such as /areas/") })).max(8).default([]).transform((l) => l.filter((x) => x.label)), sister_url: web, sister_label: t(80) }),
};
export async function saveSettings(site: string, k: string, v: Json): Promise<Result> {
  const { db } = await requireOwner(), sc = SETTINGS[k]; if (!sc) return { ok: false, error: "Unknown setting." }; const p = sc.safeParse(v); if (!p.success) return { ...bad(p.error), error: p.error.issues[0].message };
  const { error } = await db.from("site_settings").upsert({ site_id: site, key: k, value: p.data, is_public: !["notifications", "retention", "analytics"].includes(k) }, { onConflict: "site_id,key" }); if (error) return fail(error); refresh(site); return { ok: true, message: "Settings saved" };
}

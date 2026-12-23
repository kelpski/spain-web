"use server";
import { randomUUID } from "node:crypto";
import { slugify } from "../format";
import { cleanHtml } from "../sanitize";
import { columnsFor, readRow, type Refs } from "./import-map";
import { PRIVATE_KEYS } from "./property-input";
import { fail, type Result } from "./result";
import { requireStaff } from "./session";
import { allRows } from "./shared";
import type { Json } from "../types";

export type Checked = { row: number; title: string; summary: string; errors: string[]; warnings: string[]; duplicate: string | null };
const MAX = 500;
async function check(site: string, rows: Record<string, string>[], mapping: Record<string, string>) {
  const s = await requireStaff(); if (!s.sites.some((x) => x.id === site)) throw new Error("Not allowed");
  const [regions, areas, agencies, features, existing, refs] = await Promise.all([s.db.from("regions").select("id,name").eq("site_id", site), s.db.from("areas").select("id,name,region_id").eq("site_id", site), s.db.rpc("agency_options"), s.db.from("features").select("slug,name").contains("site_ids", [site]),
    allRows<{ id: string; reference: string; title: string; area_id: string | null }>((a, b) => s.db.from("properties").select("id,reference,title,area_id").eq("site_id", site).is("deleted_at", null).order("id").range(a, b)), allRows<{ property_id: string; agency_reference: string }>((a, b) => s.db.from("property_private").select("property_id,agency_reference").eq("site_id", site).not("agency_reference", "is", null).order("property_id").range(a, b))]);
  const known: Refs = { regions: regions.data ?? [], areas: areas.data ?? [], agencies: ((agencies.data ?? []) as Json[]).filter((a) => a.site_id === site) as Refs["agencies"], features: features.data ?? [] };
  const byRef = new Map(refs.map((r) => [String(r.agency_reference).toLowerCase(), r.property_id])), live = existing, key = (t: string, a: string | null) => `${slugify(t)}|${a ?? ""}`, byTitle = new Map(live.map((p) => [key(p.title, p.area_id), p.reference])), seen = new Map<string, number>();
  const out = rows.slice(0, MAX).map((r, i) => {
    const raw = Object.fromEntries(columnsFor(site).map((c) => [c.key, mapping[c.key] ? String(r[mapping[c.key]] ?? "") : ""])), x = readRow(raw, known, site), v = x.value; let duplicate: string | null = null;
    if (v) {
      const ref = v.agency_reference?.toLowerCase(), pid = ref && byRef.get(ref), k = key(v.title, v.area_id), k2 = ref ? `ref:${ref}` : k;
      if (pid) duplicate = `Agency reference already used by ${live.find((p) => p.id === pid)?.reference ?? "another property"}`; else if (byTitle.has(k)) duplicate = `Same title and area as ${byTitle.get(k)}`; else if (seen.has(k2)) duplicate = `Same as row ${seen.get(k2)} in this file`;
      if (!seen.has(k2)) seen.set(k2, i + 2);
    }
    return { row: i + 2, value: v, title: raw.title || "(no title)", summary: [raw.type, raw.area, raw.price].filter(Boolean).join(", "), errors: x.errors, warnings: x.warnings, duplicate };
  });
  return { s, out };
}
export async function checkImport(site: string, rows: Record<string, string>[], mapping: Record<string, string>): Promise<Checked[]> {
  const { out } = await check(site, rows, mapping); return out.map((x) => ({ row: x.row, title: x.title, summary: x.summary, errors: x.errors, warnings: x.warnings, duplicate: x.duplicate }));
}
/** Everything is checked again here. Nothing from a spreadsheet is ever published: each row becomes a draft. */
export async function runImport(site: string, rows: Record<string, string>[], mapping: Record<string, string>, duplicates: boolean): Promise<Result<{ created: number; skipped: number; failed: number }>> {
  const { s, out } = await check(site, rows, mapping), good = out.filter((x) => x.value && !x.errors.length && (duplicates || !x.duplicate)); let created = 0;
  for (let i = 0; i < good.length; i += 50) {
    const batch = good.slice(i, i + 50).map((x) => { const { features, lifestyles: _l, ...all } = x.value!; void _l; const id = randomUUID(), pub: Json = { id, site_id: site, slug: `import-${id}` }, priv: Json = { property_id: id, site_id: site }; for (const [k, v] of Object.entries(all)) (PRIVATE_KEYS.includes(k) ? priv : pub)[k] = v; pub.description = cleanHtml(pub.description); if (pub.slug === undefined) pub.slug = `import-${id}`; if (priv.exact_lat && priv.exact_lng) { pub.approx_lat = Math.round(priv.exact_lat * 100) / 100; pub.approx_lng = Math.round(priv.exact_lng * 100) / 100; } return { id, pub, priv, features }; });
    const a = await s.db.from("properties").insert(batch.map((b) => b.pub)).select("id,title,reference"); if (a.error) return { ...fail(a.error), error: `${created} drafts were created, then the import stopped. ${fail(a.error).error}` };
    created += batch.length;
    const b = await s.db.from("property_private").upsert(batch.map((x) => x.priv), { onConflict: "property_id" }), f = batch.flatMap((x) => x.features.map((feature_slug) => ({ property_id: x.id, feature_slug }))), c = f.length ? await s.db.from("property_features").insert(f) : { error: null };
    const e = b.error ?? c.error; if (e) return { ...fail(e), error: `${created} drafts were created, but some agency details or features are missing. ${fail(e).error}` };
    await Promise.all((a.data ?? []).map((p) => s.db.from("properties").update({ slug: `${slugify(p.title)}-${p.reference.toLowerCase()}` }).eq("id", p.id)));
  }
  const failed = out.filter((x) => x.errors.length).length;
  return { ok: true, created, failed, skipped: out.length - created - failed };
}

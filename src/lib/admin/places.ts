"use server";
import { refresh as reload } from "next/cache";
import { slugify } from "../format";
import { areaShapes, middleOf, municipalities } from "../geo/shapes";
import { fail, type Result } from "./result";
import { requireStaff } from "./session";
import { refresh } from "./shared";

async function region(id: string) {
  const s = await requireStaff(), { data } = await s.db.from("regions").select("id,site_id,name,slug,status,sort,istat_code").eq("id", id).maybeSingle();
  if (!data?.istat_code) throw new Error("This region isn't available to your account.");
  return { db: s.db, r: data };
}
/** The switch in “Regions and areas”: whether this region is on the map of the website. */
export async function switchRegion(id: string, on: boolean): Promise<Result> {
  const { db, r } = await region(id), { error } = await db.from("regions").update({ status: on ? "published" : "draft" }).eq("id", id); if (error) return fail(error);
  const { count } = on ? { count: 0 } : await db.from("properties").select("id", { count: "exact", head: true }).eq("region_id", id).in("status", ["available", "reserved"]).is("deleted_at", null);
  refresh(r.site_id); reload();
  return { ok: true, message: on ? `${r.name} is on the map` : count ? `${r.name} is off the map. Its ${count === 1 ? "home stays" : `${count} homes stay`} in the search until you hide ${count === 1 ? "it" : "them"}.` : `${r.name} is off the map` };
}
/** The main region is the one that is chosen when the homepage opens. */
export async function putFirst(id: string): Promise<Result> {
  const { db, r } = await region(id), { data } = await db.from("regions").select("id,sort").eq("site_id", r.site_id).order("sort"), order = [id, ...(data ?? []).map((x) => x.id).filter((x) => x !== id)];
  const done = await Promise.all(order.map((x, i) => db.from("regions").update({ sort: i + 1, ...(x === id ? { status: "published" } : {}) }).eq("id", x))), bad = done.find((x) => x.error); if (bad?.error) return fail(bad.error);
  refresh(r.site_id); reload(); return { ok: true, message: `The homepage now opens with ${r.name}` };
}
/** A quick start for a new region: one area for each province, ready to be renamed, split or described. */
export async function areasFromProvinces(id: string): Promise<Result> {
  const { db, r } = await region(id), [towns, { data: have }] = await Promise.all([municipalities(r.site_id, r.istat_code), db.from("areas").select("slug,municipality_codes").eq("region_id", id)]);
  const taken = new Set((have ?? []).flatMap((a) => a.municipality_codes as string[])), slugs = new Set((have ?? []).map((a) => a.slug as string)), groups = new Map<string, string[]>();
  for (const t of towns) if (!taken.has(t.code)) groups.set(t.province, [...(groups.get(t.province) ?? []), t.code]);
  const rows = await Promise.all([...groups].filter(([name]) => !slugs.has(slugify(name))).map(async ([name, codes], i) => ({ site_id: r.site_id, region_id: id, name, slug: slugify(name), summary: "", status: "published", sort: (have?.length ?? 0) + i + 1, municipality_codes: codes, ...(await middleOf(r.site_id, codes)) })));
  if (!rows.length) return { ok: false, error: "Every province already has an area." };
  const { error } = await db.from("areas").insert(rows); if (error) return fail(error);
  refresh(r.site_id); reload(); return { ok: true, message: `${rows.length} ${rows.length === 1 ? "area" : "areas"} added. Each one appears on the map as soon as it has a home or a text.` };
}
/** What the area editor draws: every town of the region, and which of them other areas already use. */
export async function townsOf(regionId: string, areaId: string | null) {
  const { db, r } = await region(regionId), [towns, { data }] = await Promise.all([municipalities(r.site_id, r.istat_code), db.from("areas").select("id,name,municipality_codes").eq("region_id", regionId)]);
  const taken: Record<string, string> = {}; for (const a of data ?? []) if (a.id !== areaId) for (const c of a.municipality_codes as string[]) taken[c] = a.name;
  const whole = (await areaShapes(r.site_id, r.istat_code, [{ id: "all", codes: towns.map((t) => t.code) }])).areas.all;
  return { towns, taken, box: whole?.box ?? [0, 0, 1, 1] };
}

import "server-only";
import type { Staff } from "./session";
import type { Json } from "../types";
export type EnquiryQuery = Record<string, string | undefined>;
/** One definition of the filters, shared by the table, the board and the export. */
export async function enquiries(s: Staff, q: EnquiryQuery, from = 0, to = 24) {
  let r = s.db.from("enquiries").select("*", { count: "exact" }).in("site_id", s.siteIds);
  const t = (q.q ?? "").replace(/[%_,()*\\"]/g, " ").trim(); if (t) r = r.or(`name.ilike.%${t}%,email.ilike.%${t}%,phone.ilike.%${t}%,message.ilike.%${t}%`);
  for (const k of ["type", "stage", "source", "agency_id"] as const) if (q[k]) r = r.eq(k, q[k]);
  if (q.due) r = r.lte("next_follow_up", new Date().toISOString().slice(0, 10));
  const { data, count, error } = await r.order("created_at", { ascending: false }).order("id").range(from, to); if (error) throw new Error(error.message);
  const list = (data ?? []) as Json[], ids = (k: string) => [...new Set(list.map((x) => x[k]).filter(Boolean))];
  const chunks = (l: string[]) => Array.from({ length: Math.ceil(l.length / 100) }, (_, i) => l.slice(i * 100, i * 100 + 100));
  const load = async (t: string, c: string, k: string) => ({ data: (await Promise.all(chunks(ids(k)).map((x) => s.db.from(t).select(c).in("id", x)))).flatMap((r) => (r.data ?? []) as unknown as Json[]) });
  const [p, a] = await Promise.all([load("properties", "id,title,reference", "property_id"), load("areas", "id,name", "area_id")]);
  const prop = new Map(p.data.map((x) => [x.id, x])), area = new Map(a.data.map((x) => [x.id, x.name]));
  return { total: count ?? 0, list: list.map((x) => ({ ...x, property: prop.get(x.property_id) ?? null, area: area.get(x.area_id) ?? null }) as Json) };
}
export const aboutOf = (e: Json) => e.property ? `${e.property.title} (${e.property.reference})` : (e.area ?? e.details?.location ?? "");

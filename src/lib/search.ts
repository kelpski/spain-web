import { hectares } from "./format";
import { SORTS, vocabulary } from "./options";

export const FEATURE_KEYS = { pool: "pool", seaView: "sea-view", terrace: "terrace", parking: "parking", lift: "lift" } as const;
type FeatureKey = keyof typeof FEATURE_KEYS;
const NUMBERS = ["minPrice", "maxPrice", "beds", "baths", "minLiving", "maxLiving", "minLand", "maxLand"] as const;
type NumberKey = (typeof NUMBERS)[number];
export type Filters = { region?: string; area: string[]; type: string[]; condition: string[]; lifestyle?: string; sort: keyof typeof SORTS; page: number; view: "grid" | "map" } & Partial<Record<NumberKey, number>> & Partial<Record<FeatureKey, true>>;
export type Query = Record<string, string | string[] | undefined>;

const slugs = (v: string | undefined, allowed?: object) =>
  [...new Set((v ?? "").split(",").map((s) => s.trim().toLowerCase()).filter((s) => /^[a-z0-9-]{1,60}$/.test(s) && (!allowed || Object.hasOwn(allowed, s))))];
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v.join(",") : v);

/** URL → filters. Anything malformed is ignored, never guessed. */
export function parseFilters(q: Query, site = "spain"): Filters {
  const { types, conditions } = vocabulary(site);
  const f: Filters = {
    region: slugs(one(q.region))[0], area: slugs(one(q.area)), type: slugs(one(q.type), types), condition: slugs(one(q.condition), conditions),
    lifestyle: slugs(one(q.lifestyle))[0], sort: "newest", page: 1, view: one(q.view) === "map" ? "map" : "grid",
  };
  for (const k of NUMBERS) {
    const n = Number(one(q[k]));
    if (one(q[k]) && Number.isFinite(n) && n > 0) f[k] = Math.min(Math.round(n), 1e9);
  }
  for (const k of Object.keys(FEATURE_KEYS) as FeatureKey[]) if (one(q[k]) === "true") f[k] = true;
  const sort = one(q.sort);
  if (sort && Object.hasOwn(SORTS, sort)) f.sort = sort as Filters["sort"];
  const page = Number(one(q.page));
  if (Number.isInteger(page) && page > 1) f.page = Math.min(page, 500);
  return f;
}

/** Filters → URL query, in a stable order so the same search always has the same address. */
export function toQuery(f: Partial<Filters>): string {
  const p: [string, string][] = [];
  if (f.region) p.push(["region", f.region]);
  if (f.area?.length) p.push(["area", f.area.join(",")]);
  if (f.type?.length) p.push(["type", f.type.join(",")]);
  for (const k of NUMBERS) if (f[k]) p.push([k, String(f[k])]);
  if (f.condition?.length) p.push(["condition", f.condition.join(",")]);
  for (const k of Object.keys(FEATURE_KEYS) as FeatureKey[]) if (f[k]) p.push([k, "true"]);
  if (f.lifestyle) p.push(["lifestyle", f.lifestyle]);
  if (f.sort && f.sort !== "newest") p.push(["sort", f.sort]);
  if (f.view === "map") p.push(["view", "map"]);
  if (f.page && f.page > 1) p.push(["page", String(f.page)]);
  return p.length ? "?" + p.map(([k, v]) => `${k}=${v}`).join("&") : "";
}

export type Chip = { key: string; label: string; without: Filters };
export type Names = { regions: Record<string, string>; areas: Record<string, string>; lifestyles: Record<string, string>; features: Record<string, string> };

/** One removable chip per active filter. */
export function activeChips(f: Filters, names: Names, site = "spain"): Chip[] {
  const { types, conditions } = vocabulary(site), land = (n: number) => (site === "italy" ? hectares(n) : `${n} m²`);
  const euro = (n: number) => "€" + n.toLocaleString("en-IE");
  const out: Chip[] = [];
  const add = (key: string, label: string, patch: Partial<Filters>) => out.push({ key, label, without: { ...f, page: 1, ...patch } });
  if (f.region) add("region", names.regions[f.region] ?? f.region, { region: undefined });
  for (const a of f.area) add(`area-${a}`, names.areas[a] ?? a, { area: f.area.filter((x) => x !== a) });
  for (const t of f.type) add(`type-${t}`, types[t], { type: f.type.filter((x) => x !== t) });
  if (f.minPrice) add("minPrice", `From ${euro(f.minPrice)}`, { minPrice: undefined });
  if (f.maxPrice) add("maxPrice", `Up to ${euro(f.maxPrice)}`, { maxPrice: undefined });
  if (f.beds) add("beds", `${f.beds}+ bedrooms`, { beds: undefined });
  if (f.baths) add("baths", `${f.baths}+ bathrooms`, { baths: undefined });
  if (f.minLiving) add("minLiving", `Living area from ${f.minLiving} m²`, { minLiving: undefined });
  if (f.maxLiving) add("maxLiving", `Living area to ${f.maxLiving} m²`, { maxLiving: undefined });
  if (f.minLand) add("minLand", `Land from ${land(f.minLand)}`, { minLand: undefined });
  if (f.maxLand) add("maxLand", `Land to ${land(f.maxLand)}`, { maxLand: undefined });
  for (const c of f.condition) add(`condition-${c}`, conditions[c], { condition: f.condition.filter((x) => x !== c) });
  for (const k of Object.keys(FEATURE_KEYS) as FeatureKey[]) if (f[k]) add(k, names.features[FEATURE_KEYS[k]] ?? k, { [k]: undefined });
  if (f.lifestyle) add("lifestyle", names.lifestyles[f.lifestyle] ?? f.lifestyle, { lifestyle: undefined });
  return out;
}

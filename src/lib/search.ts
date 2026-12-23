import { hectares, money } from "./format";
import { english } from "./i18n/say";
import { SORTS, vocabulary } from "./options";
import type { Property } from "./types";

export const FEATURE_KEYS = { pool: "pool", seaView: "sea-view", terrace: "terrace", parking: "parking", lift: "lift" } as const;
type FeatureKey = keyof typeof FEATURE_KEYS;
const NUMBERS = ["minPrice", "maxPrice", "beds", "baths", "minLiving", "maxLiving", "minLand", "maxLand"] as const;
type NumberKey = (typeof NUMBERS)[number];
export type Filters = { region?: string; area: string[]; type: string[]; condition: string[]; feature?: string[]; lifestyle?: string; sort: keyof typeof SORTS; page: number; view: "grid" | "map" } & Partial<Record<NumberKey, number>> & Partial<Record<FeatureKey, true>>;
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
  const feature = slugs(one(q.features)).slice(0, 20);
  if (feature.length) f.feature = feature;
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
  if (f.feature?.length) p.push(["features", f.feature.join(",")]);
  if (f.lifestyle) p.push(["lifestyle", f.lifestyle]);
  if (f.sort && f.sort !== "newest") p.push(["sort", f.sort]);
  if (f.view === "map") p.push(["view", "map"]);
  if (f.page && f.page > 1) p.push(["page", String(f.page)]);
  return p.length ? "?" + p.map(([k, v]) => `${k}=${v}`).join("&") : "";
}

export type Chip = { key: string; label: string; without: Filters };
export type Names = { regions: Record<string, string>; areas: Record<string, string>; lifestyles: Record<string, string>; features: Record<string, string> };

/** One removable chip per active filter. */
export function activeChips(f: Filters, names: Names, site = "spain", _ = english): Chip[] {
  const { types, conditions } = vocabulary(site), land = (n: number) => (site === "italy" ? hectares(n, _.lang) : `${n} m²`);
  const euro = (n: number) => money(n, "EUR", _.lang);
  const out: Chip[] = [];
  const add = (key: string, label: string, patch: Partial<Filters>) => out.push({ key, label, without: { ...f, page: 1, ...patch } });
  if (f.region) add("region", names.regions[f.region] ?? f.region, { region: undefined });
  for (const a of f.area) add(`area-${a}`, names.areas[a] ?? a, { area: f.area.filter((x) => x !== a) });
  for (const t of f.type) add(`type-${t}`, _(types[t]), { type: f.type.filter((x) => x !== t) });
  if (f.minPrice) add("minPrice", _("From {x}", { x: euro(f.minPrice) }), { minPrice: undefined });
  if (f.maxPrice) add("maxPrice", _("Up to {x}", { x: euro(f.maxPrice) }), { maxPrice: undefined });
  if (f.beds) add("beds", _("{n}+ bedrooms", { n: f.beds }), { beds: undefined });
  if (f.baths) add("baths", _("{n}+ bathrooms", { n: f.baths }), { baths: undefined });
  if (f.minLiving) add("minLiving", _("Living area from {x}", { x: `${f.minLiving} m²` }), { minLiving: undefined });
  if (f.maxLiving) add("maxLiving", _("Living area to {x}", { x: `${f.maxLiving} m²` }), { maxLiving: undefined });
  if (f.minLand) add("minLand", _("Land from {x}", { x: land(f.minLand) }), { minLand: undefined });
  if (f.maxLand) add("maxLand", _("Land to {x}", { x: land(f.maxLand) }), { maxLand: undefined });
  for (const c of f.condition) add(`condition-${c}`, _(conditions[c]), { condition: f.condition.filter((x) => x !== c) });
  for (const k of Object.keys(FEATURE_KEYS) as FeatureKey[]) if (f[k]) add(k, names.features[FEATURE_KEYS[k]] ?? k, { [k]: undefined });
  for (const s of f.feature ?? []) add(`feature-${s}`, names.features[s] ?? s, { feature: f.feature!.filter((x) => x !== s) });
  if (f.lifestyle) add("lifestyle", names.lifestyles[f.lifestyle] ?? f.lifestyle, { lifestyle: undefined });
  return out;
}

/** What a home needs for the filter to judge it in the browser. */
export type Searchable = Pick<Property, "id" | "price" | "type" | "region_id" | "area_id" | "bedrooms" | "bathrooms" | "living_area" | "land_area" | "condition" | "feature_slugs" | "lifestyle_slugs">;
type Ref = { id: string; slug: string };
/** The features a visitor asked for, whichever way they were written in the address. */
export const wantedFeatures = (f: Filters) => [...(Object.keys(FEATURE_KEYS) as FeatureKey[]).filter((k) => f[k]).map((k) => FEATURE_KEYS[k] as string), ...(f.feature ?? [])];
/** The rules of searchProperties in data.ts, for homes the browser already has: the same filters always give the same homes. */
export function matchHomes<H extends Searchable>(homes: H[], f: Filters, regions: Ref[], areas: Ref[]): H[] {
  const id = (l: Ref[], s: string) => l.find((x) => x.slug === s)?.id ?? "none", place = f.area.map((a) => id(areas, a)), want = wantedFeatures(f);
  const min = (v: unknown, n?: number) => !n || (v != null && Number(v) >= n), max = (v: unknown, n?: number) => !n || (v != null && Number(v) <= n);
  const list = homes.filter((p) => (!f.region || p.region_id === id(regions, f.region)) && (!place.length || place.includes(p.area_id ?? "")) && (!f.type.length || f.type.includes(p.type ?? "")) && (!f.condition.length || f.condition.includes(p.condition ?? ""))
    && min(p.price, f.minPrice) && max(p.price, f.maxPrice) && min(p.bedrooms, f.beds) && min(p.bathrooms, f.baths) && min(p.living_area, f.minLiving) && max(p.living_area, f.maxLiving) && min(p.land_area, f.minLand) && max(p.land_area, f.maxLand)
    && want.every((w) => p.feature_slugs?.includes(w)) && (!f.lifestyle || p.lifestyle_slugs?.includes(f.lifestyle)));
  const by = (g: (p: H) => number | null, up = 1) => list.sort((a, b) => (g(a) == null ? 1 : g(b) == null ? -1 : (Number(g(a)) - Number(g(b))) * up));
  return f.sort === "price-asc" ? by((p) => p.price) : f.sort === "price-desc" ? by((p) => p.price, -1) : f.sort === "largest" ? by((p) => p.living_area, -1) : list;
}

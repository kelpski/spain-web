import { FEATURE_KEYS, type Filters } from "@/lib/search";
import type { Property } from "@/lib/types";
type Place = { id: string; slug: string };
let data: { homes: Property[]; areas: Place[]; regions: Place[] } = { homes: [], areas: [], regions: [] };
export const load = (d: typeof data) => { data = d; };
/** The same rules as searchProperties in src/lib/data.ts, for the static preview. */
export function find(f: Filters): Property[] {
  const id = (l: Place[], s: string) => l.find((x) => x.slug === s)?.id ?? "none";
  const min = (v: unknown, n?: number) => !n || (v != null && Number(v) >= n), max = (v: unknown, n?: number) => !n || (v != null && Number(v) <= n);
  const areas = f.area.map((a) => id(data.areas, a)), want = (Object.keys(FEATURE_KEYS) as (keyof typeof FEATURE_KEYS)[]).filter((k) => f[k]).map((k) => FEATURE_KEYS[k]);
  const list = data.homes.filter((p) => (!f.region || p.region_id === id(data.regions, f.region)) && (!areas.length || areas.includes(p.area_id ?? "")) && (!f.type.length || f.type.includes(p.type ?? "")) && (!f.condition.length || f.condition.includes(p.condition ?? ""))
    && min(p.price, f.minPrice) && max(p.price, f.maxPrice) && min(p.bedrooms, f.beds) && min(p.bathrooms, f.baths) && min(p.living_area, f.minLiving) && max(p.living_area, f.maxLiving) && min(p.land_area, f.minLand) && max(p.land_area, f.maxLand)
    && want.every((w) => p.feature_slugs?.includes(w)) && (!f.lifestyle || p.lifestyle_slugs?.includes(f.lifestyle)));
  const by = (g: (p: Property) => number | null | undefined, up = 1) => list.sort((a, b) => (g(a) == null ? 1 : g(b) == null ? -1 : (g(a)! - g(b)!) * up));
  return f.sort === "price-asc" ? by((p) => p.price) : f.sort === "price-desc" ? by((p) => p.price, -1) : f.sort === "largest" ? by((p) => p.living_area, -1) : list;
}

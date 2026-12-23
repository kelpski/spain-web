import "server-only";
import { cache } from "react";
import { merge } from "topojson-client";
import type { GeometryCollection, MultiPolygon, Polygon, Topology } from "topojson-specification";
import { centreOf, shapeOf, unproject, type Shape } from "./italy";
import regions from "./italy/regions.json";

type Town = { id: string; n: string; p: string };
type Towns = Topology<{ m: GeometryCollection<Town> }>;
/** Every region of Italy by ISTAT code, light enough for any page. */
export const regionShapes = cache((): Record<string, Shape> => Object.fromEntries((regions as unknown as GeoJSON.FeatureCollection<GeoJSON.MultiPolygon, { code: string }>).features.map((f) => [f.properties.code, shapeOf(f.geometry)])));
const files = new Map<string, Promise<Towns>>();
const towns = (istat: string) => { if (!/^(0[1-9]|1\d|20)$/.test(istat)) return null; if (!files.has(istat)) files.set(istat, import(`./italy/${istat}.json`).then((m) => (m.default ?? m) as Towns)); return files.get(istat)!; };
const drawn = new Map<string, Shape>();
/** Joins municipalities into the outline of an area, and draws what is left of the region as one quiet shape. */
export async function areaShapes(istat: string | null | undefined, areas: { id: string; codes: string[] }[]): Promise<{ areas: Record<string, Shape>; rest: string }> {
  const t = istat ? await towns(istat) : null;
  if (!t) return { areas: {}, rest: "" };
  const all = t.objects.m.geometries as (Polygon<Town> | MultiPolygon<Town>)[];
  const join = (codes: string[]) => {
    const key = `${istat}:${[...codes].sort().join()}`, known = drawn.get(key);
    if (known) return known;
    const want = new Set(codes), found = all.filter((g) => want.has(String(g.id)));
    if (!found.length) return null;
    const s = shapeOf(merge(t, found as never), 14);
    if (drawn.size > 400) drawn.clear();
    drawn.set(key, s);
    return s;
  };
  const used = new Set(areas.flatMap((a) => a.codes)), rest = join(all.map((g) => String(g.id)).filter((c) => !used.has(c)));
  return { areas: Object.fromEntries(areas.flatMap((a) => { const s = join(a.codes); return s ? [[a.id, s]] : []; })), rest: rest?.d ?? "" };
}
/** Every municipality of a region, for the area editor. */
export async function municipalities(istat: string | null | undefined) {
  const t = istat ? await towns(istat) : null;
  if (!t) return [];
  const { feature } = await import("topojson-client");
  return feature(t, t.objects.m).features.map((f) => ({ code: String(f.properties.id), name: f.properties.n, province: f.properties.p, d: shapeOf(f.geometry as GeoJSON.MultiPolygon).d })).sort((a, b) => a.name.localeCompare(b.name, "it"));
}
/** The middle of an area, for its label and for homes without a position of their own. */
export async function middleOf(codes: string[]) {
  const first = codes[0]; if (!first) return null;
  // The first digits of a municipality code name its province, not its region, so the right file is found by trying them.
  for (let i = 1; i <= 20; i++) { const s = (await areaShapes(String(i).padStart(2, "0"), [{ id: "a", codes }])).areas.a; if (s) { const [lng, lat] = unproject(...centreOf(s.box)); return { lat: Math.round(lat * 1000) / 1000, lng: Math.round(lng * 1000) / 1000 }; } }
  return null;
}

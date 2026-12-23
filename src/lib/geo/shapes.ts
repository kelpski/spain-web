import "server-only";
import { cache } from "react";
import { merge } from "topojson-client";
import type { GeometryCollection, MultiPolygon, Polygon, Topology } from "topojson-specification";
import { centreOf, country, shapeOf, unproject, type Box, type Shape } from "./country";
import italy from "./italy/regions.json";
import spain from "./spain/regions.json";

/** `c` marks the towns a close-up is about, when that isn't the whole region: Barcelona opens on the city, Madrid on its centre. */
type Town = { id: string; n: string; p: string; c?: 1 };
type Towns = Topology<{ m: GeometryCollection<Town> }>;
const REGIONS: Record<string, unknown> = { italy, spain };
/** Every region of a country by its official code, light enough for any page. */
export const regionShapes = cache((site: string): Record<string, Shape> => Object.fromEntries((REGIONS[site] as GeoJSON.FeatureCollection<GeoJSON.MultiPolygon, { code: string }>).features.map((f) => [f.properties.code, shapeOf(site, f.geometry)])));
const files = new Map<string, Promise<Towns>>();
const towns = (site: string, code: string) => {
  if (!Object.hasOwn(country(site).names, code)) return null;
  const key = `${site}/${code}`; if (!files.has(key)) files.set(key, (site === "italy" ? import(`./italy/${code}.json`) : import(`./spain/${code}.json`)).then((m) => (m.default ?? m) as Towns));
  return files.get(key)!;
};
const drawn = new Map<string, Shape>();
/** Joins municipalities into the outline of an area, and draws what is left of the region as one quiet shape. `view` is what a close-up should show, if that isn't the region. */
export async function areaShapes(site: string, code: string | null | undefined, areas: { id: string; codes: string[] }[]): Promise<{ areas: Record<string, Shape>; rest: string; view: Box | null }> {
  const t = code ? await towns(site, code) : null;
  if (!t) return { areas: {}, rest: "", view: null };
  const all = t.objects.m.geometries as (Polygon<Town> | MultiPolygon<Town>)[], some = all.filter((g) => g.properties?.c), core = some.length ? some : all;
  const join = (codes: string[]) => {
    const key = `${site}:${code}:${[...codes].sort().join()}`, known = drawn.get(key);
    if (known) return known;
    const want = new Set(codes), found = all.filter((g) => want.has(String(g.id)));
    if (!found.length) return null;
    const s = shapeOf(site, merge(t, found as never), country(site).k * 0.014 * (some.length ? 0.2 : 1));
    if (drawn.size > 400) drawn.clear();
    drawn.set(key, s);
    return s;
  };
  const used = new Set(areas.flatMap((a) => a.codes)), rest = join(core.map((g) => String(g.id)).filter((c) => !used.has(c))), shapes = Object.fromEntries(areas.flatMap((a) => { const s = join(a.codes); return s ? [[a.id, s]] : []; }));
  return { areas: shapes, rest: rest?.d ?? "", view: some.length ? around([...Object.values(shapes), ...(rest ? [rest] : [])].map((s) => s.box)) : null };
}
const around = (l: Box[]): Box => { const x = Math.min(...l.map((b) => b[0])), y = Math.min(...l.map((b) => b[1])); return [x, y, Math.max(...l.map((b) => b[0] + b[2])) - x, Math.max(...l.map((b) => b[1] + b[3])) - y]; };
/** Every municipality of a region, for the area editor. */
export async function municipalities(site: string, code: string | null | undefined) {
  const t = code ? await towns(site, code) : null;
  if (!t) return [];
  const { feature } = await import("topojson-client");
  return feature(t, t.objects.m).features.map((f) => ({ code: String(f.properties.id), name: f.properties.n, province: f.properties.p, d: shapeOf(site, f.geometry as GeoJSON.MultiPolygon).d })).sort((a, b) => a.name.localeCompare(b.name, site === "italy" ? "it" : "es"));
}
/** The middle of an area, for its label and for homes without a position of their own. */
export async function middleOf(site: string, codes: string[]) {
  if (!codes[0]) return null;
  // An Italian municipality code names its province, not its region, so the right file is found by trying them. Spanish codes begin with the province.
  const all = Object.keys(country(site).names), first = codes[0].slice(0, 2);
  for (const code of site === "italy" ? all : [first, ...all.filter((c) => c > "70")]) { const s = (await areaShapes(site, code, [{ id: "a", codes }])).areas.a; if (s) { const [lng, lat] = unproject(site, ...centreOf(s.box)); return { lat: Math.round(lat * 1000) / 1000, lng: Math.round(lng * 1000) / 1000 }; } }
  return null;
}

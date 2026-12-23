import "server-only";
import { cache } from "react";
import { getAreaCounts, getFinderHomes, getPublicAreas, getRegions } from "@/lib/data";
import { centreOf, project, REGION_NAMES, type Box } from "@/lib/geo/italy";
import { areaShapes, regionShapes } from "@/lib/geo/italy-shapes";
import type { Img } from "@/lib/types";

export type MapPlace = { id: string; slug: string; name: string; text: string; hero: Img | null; count: number; from: number | null; d: string; box: Box; at: [number, number] };
export type MapRegion = MapPlace & { areas: MapPlace[]; rest: string };
export type MapData = { regions: MapRegion[]; quiet: { name: string; d: string }[] };

/** Regions and areas exactly as staff published them, with their outlines. The first region in the admin panel's order is the main one. */
export const getMapData = cache(async (site: string): Promise<MapData> => {
  const [regions, areas, counts, homes] = await Promise.all([getRegions(site), getPublicAreas(site), getAreaCounts(site), getFinderHomes(site)]);
  const shapes = regionShapes(), from = (key: "region_id" | "area_id", id: string) => { const p = homes.filter((h) => h[key] === id && h.price).map((h) => Number(h.price)); return p.length ? Math.min(...p) : null; };
  const spot = (x: { lat: number | null; lng: number | null }, box: Box): [number, number] => (x.lat && x.lng ? project(Number(x.lng), Number(x.lat)) : centreOf(box));
  const live = await Promise.all(regions.filter((r) => r.status === "published" && r.istat_code && shapes[r.istat_code]).map(async (r) => {
    const mine = areas.filter((a) => a.region_id === r.id), drawn = await areaShapes(r.istat_code, mine.map((a) => ({ id: a.id, codes: a.municipality_codes ?? [] }))), s = shapes[r.istat_code!];
    return {
      id: r.id, slug: r.slug, name: r.name, text: r.content.lead ?? "", hero: r.hero, count: counts[r.id] ?? 0, from: from("region_id", r.id), ...s, at: spot(r, s.box), rest: drawn.rest,
      areas: mine.flatMap((a) => (drawn.areas[a.id] ? [{ id: a.id, slug: a.slug, name: a.name, text: a.summary, hero: a.hero, count: a.count, from: from("area_id", a.id), ...drawn.areas[a.id], at: spot(a, drawn.areas[a.id].box) }] : [])),
    };
  }));
  const used = new Set(regions.filter((r) => live.some((l) => l.id === r.id)).map((r) => r.istat_code));
  return { regions: live, quiet: Object.entries(shapes).filter(([code]) => !used.has(code)).map(([code, s]) => ({ name: REGION_NAMES[code], d: s.d })) };
});

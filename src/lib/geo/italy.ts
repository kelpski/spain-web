import type { Topology } from "topojson-specification";
/** One projection for the whole country, so the map can move from Italy to a single town without redrawing. Whole numbers keep the page small. */
const K = 1000, COS = Math.cos((42.5 * Math.PI) / 180);
export const project = (lng: number, lat: number): [number, number] => [Math.round((lng - 6.5) * COS * K), Math.round((47.2 - lat) * K)];
export const unproject = (x: number, y: number): [number, number] => [x / K / COS + 6.5, 47.2 - y / K];
export type Box = [x: number, y: number, width: number, height: number];
export type Shape = { d: string; box: Box };
export type MunicipalityMap = Topology;
export const COUNTRY: Box = [0, 0, 8950, 11850];

type Polygons = GeoJSON.Polygon | GeoJSON.MultiPolygon;
/** Turns a boundary into a compact SVG path. Islets too small to see are left out, unless there is nothing else. */
export function shapeOf(g: Polygons, smallest = 0): Shape {
  const rings = (g.type === "Polygon" ? [g.coordinates] : g.coordinates).flat().map((r) => r.map(([x, y]) => project(x, y))).map((r) => ({ r, w: size(r) }));
  const keep = rings.filter((x) => x.w >= smallest), list = keep.length ? keep : rings;
  let d = "", x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const { r } of list) {
    let [px, py] = r[0];
    d += `M${px} ${py}l`;
    let first = true;
    for (const [x, y] of r) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); if (x === px && y === py) continue; d += `${first ? "" : " "}${x - px} ${y - py}`; first = false; px = x; py = y; }
    d += "z";
  }
  return { d, box: [x0, y0, x1 - x0, y1 - y0] };
}
const size = (r: [number, number][]) => { const xs = r.map((p) => p[0]), ys = r.map((p) => p[1]); return Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); };
/** Space around a shape, with the proportions the map has on the page. */
export function frame([x, y, w, h]: Box, ratio = COUNTRY[2] / COUNTRY[3], air = 0.08): Box {
  const W = Math.max(w, h * ratio) * (1 + air * 2), H = W / ratio;
  return [Math.round(x + w / 2 - W / 2), Math.round(y + h / 2 - H / 2), Math.round(W), Math.round(H)];
}
/** English names by ISTAT code, so the map can say which region someone touched even when nothing is published there. */
export const REGION_NAMES: Record<string, string> = { "01": "Piedmont", "02": "Aosta Valley", "03": "Lombardy", "04": "Trentino-South Tyrol", "05": "Veneto", "06": "Friuli Venezia Giulia", "07": "Liguria", "08": "Emilia-Romagna", "09": "Tuscany", "10": "Umbria", "11": "Marche", "12": "Lazio", "13": "Abruzzo", "14": "Molise", "15": "Campania", "16": "Puglia", "17": "Basilicata", "18": "Calabria", "19": "Sicily", "20": "Sardinia" };
export const centreOf = ([x, y, w, h]: Box): [number, number] => [Math.round(x + w / 2), Math.round(y + h / 2)];

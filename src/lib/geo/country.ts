import type { Topology } from "topojson-specification";
/** One projection per country, so its map can move from the whole country to a single town without redrawing. Whole numbers keep the page small. */
type Country = { name: string; lng: number; lat: number; cos: number; k: number; box: Box; names: Record<string, string> };
const cos = (lat: number) => Math.cos((lat * Math.PI) / 180);
/** The Canary Islands lie far out in the Atlantic. As on most maps of Spain, they are shown in the empty corner below the Balearics. */
const INSET = { west: -12, lng: 17.75, lat: 8.45, right: 65000, top: 58000 };
export function project(site: string, lng: number, lat: number): [number, number] {
  const c = country(site); if (site === "spain" && lng < INSET.west) { lng += INSET.lng; lat += INSET.lat; }
  return [Math.round((lng - c.lng) * c.cos * c.k), Math.round((c.lat - lat) * c.k)];
}
export function unproject(site: string, x: number, y: number): [number, number] {
  const c = country(site), lng = x / c.k / c.cos + c.lng, lat = c.lat - y / c.k;
  return site === "spain" && x > INSET.right && y > INSET.top ? [lng - INSET.lng, lat - INSET.lat] : [lng, lat];
}
export type Box = [x: number, y: number, width: number, height: number];
export type Shape = { d: string; box: Box };
export type MunicipalityMap = Topology;

type Polygons = GeoJSON.Polygon | GeoJSON.MultiPolygon;
/** Turns a boundary into a compact SVG path. Islets too small to see are left out, unless there is nothing else. */
export function shapeOf(site: string, g: Polygons, smallest = 0): Shape {
  const rings = (g.type === "Polygon" ? [g.coordinates] : g.coordinates).flat().map((r) => r.map(([x, y]) => project(site, x, y))).map((r) => ({ r, w: size(r) }));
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
export function frame([x, y, w, h]: Box, ratio: number, air = 0.08): Box {
  const W = Math.max(w, h * ratio) * (1 + air * 2), H = W / ratio;
  return [Math.round(x + w / 2 - W / 2), Math.round(y + h / 2 - H / 2), Math.round(W), Math.round(H)];
}
/** The names are in English, by official code, so the map can say which place someone touched even when nothing is published there.
 *  Italy: regions, ISTAT codes. Spain: provinces, INE codes; the Balearic Islands are three places here, so Menorca is 71 and Ibiza with Formentera 72. */
const COUNTRIES: Record<string, Country> = {
  italy: { name: "Italy", lng: 6.5, lat: 47.2, cos: cos(42.5), k: 1000, box: [0, 0, 8950, 11850], names: { "01": "Piedmont", "02": "Aosta Valley", "03": "Lombardy", "04": "Trentino-South Tyrol", "05": "Veneto", "06": "Friuli Venezia Giulia", "07": "Liguria", "08": "Emilia-Romagna", "09": "Tuscany", "10": "Umbria", "11": "Marche", "12": "Lazio", "13": "Abruzzo", "14": "Molise", "15": "Campania", "16": "Puglia", "17": "Basilicata", "18": "Calabria", "19": "Sicily", "20": "Sardinia" } },
  spain: { name: "Spain", lng: -9.4, lat: 43.9, cos: cos(40), k: 10000, box: [0, 0, 106000, 80000], names: { "01": "Álava", "02": "Albacete", "03": "Alicante", "04": "Almería", "05": "Ávila", "06": "Badajoz", "07": "Mallorca", "08": "Barcelona", "09": "Burgos", "10": "Cáceres", "11": "Cádiz", "12": "Castellón", "13": "Ciudad Real", "14": "Córdoba", "15": "A Coruña", "16": "Cuenca", "17": "Girona", "18": "Granada", "19": "Guadalajara", "20": "Gipuzkoa", "21": "Huelva", "22": "Huesca", "23": "Jaén", "24": "León", "25": "Lleida", "26": "La Rioja", "27": "Lugo", "28": "Madrid", "29": "Málaga", "30": "Murcia", "31": "Navarre", "32": "Ourense", "33": "Asturias", "34": "Palencia", "35": "Las Palmas", "36": "Pontevedra", "37": "Salamanca", "38": "Tenerife", "39": "Cantabria", "40": "Segovia", "41": "Seville", "42": "Soria", "43": "Tarragona", "44": "Teruel", "45": "Toledo", "46": "Valencia", "47": "Valladolid", "48": "Biscay", "49": "Zamora", "50": "Zaragoza", "71": "Menorca", "72": "Ibiza" } },
};
export const country = (site: string): Country => COUNTRIES[site] ?? COUNTRIES.spain;
export const centreOf = ([x, y, w, h]: Box): [number, number] => [Math.round(x + w / 2), Math.round(y + h / 2)];

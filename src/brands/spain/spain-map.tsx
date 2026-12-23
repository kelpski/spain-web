import provinces from "@/lib/geo/spain-provinces.json";

/** Spain's provinces, generated from public domain map data (Natural Earth). The Canary Islands sit in their usual inset. */
const K = Math.cos((40 * Math.PI) / 180), S = 1000 / ((4.6 + 9.6) * K), X0 = -9.6, Y0 = 44.1, CANARY = { x: -603.3, y: 1513 };
export const SPAIN_BOX = { x: 14, y: 20, w: 978, h: 790 };
const xy = (lat: number, lng: number) => { const x = (lng - X0) * K * S, y = (Y0 - lat) * S; return lat < 30 ? [(x - CANARY.x) * 0.8 + 20, (y - CANARY.y) * 0.8 + 800] : [x, y]; };
/** Where a coordinate falls on the drawing, in percent. */
export const spot = (lat: number, lng: number) => { const [x, y] = xy(lat, lng); return { x: +(((x - SPAIN_BOX.x) / SPAIN_BOX.w) * 100).toFixed(2), y: +(((y - SPAIN_BOX.y) / SPAIN_BOX.h) * 100).toFixed(2) }; };
const rings = provinces.map((p) => {
  const [from, steps] = p.path.slice(1, -1).split("l"), d = steps.split(" ").map(Number), ring = [from.split(" ").map(Number)];
  for (let i = 0; i < d.length; i += 2) { const [x, y] = ring[ring.length - 1]; ring.push([x + d[i], y + d[i + 1]]); }
  return ring;
});
/** The province or island a coordinate lies in, so a place added in the admin panel finds its own outline. */
export function outlineAt(lat: number, lng: number) {
  const [x, y] = xy(lat, lng);
  return rings.findIndex((r) => r.reduce((hit, [ax, ay], i) => { const [bx, by] = r[(i + 1) % r.length]; return (ay > y) !== (by > y) && x < ((bx - ax) * (y - ay)) / (by - ay) + ax ? !hit : hit; }, false));
}
export const OUTLINES = provinces.map((p) => p.path);
/** The same drawing with one marked position: shows roughly where a home is. */
export function SpainMark({ lat, lng }: { lat: number; lng: number }) {
  const [x, y] = xy(lat, lng);
  return <svg viewBox={`${SPAIN_BOX.x} ${SPAIN_BOX.y} ${SPAIN_BOX.w} ${SPAIN_BOX.h}`} className="h-full w-full p-4" aria-hidden><path d={OUTLINES.join("")} fill="#d6d7e0" stroke="var(--c-pale)" strokeWidth="2.5" strokeLinejoin="round" /><circle cx={x} cy={y} r="40" fill="var(--c-accent)" opacity=".18" /><circle cx={x} cy={y} r="13" fill="var(--c-accent)" stroke="#fff" strokeWidth="4" /></svg>;
}

import map from "@/lib/geo/spain-dots.json";

/** Spain as evenly spaced dots, generated from public domain map data (Natural Earth). The Canary Islands sit in their usual inset. */
const K = Math.cos((40 * Math.PI) / 180), S = 1000 / ((4.6 + 9.6) * K), X0 = -9.6, Y0 = 44.1;
export const SPAIN_BOX = { x: 20, y: 25, w: 990, h: 765 };
const xy = (lat: number, lng: number) => [(lng - X0) * K * S, (Y0 - lat) * S];
/** Where a coordinate falls on the drawing, in percent. */
export const spot = (lat: number, lng: number) => { const [x, y] = xy(lat, lng); return { x: +(((x - SPAIN_BOX.x) / SPAIN_BOX.w) * 100).toFixed(2), y: +(((y - SPAIN_BOX.y) / SPAIN_BOX.h) * 100).toFixed(2) }; };
const path = (dots: number[][]) => dots.map(([x, y]) => `M${x} ${y}h0`).join("");
export const SPAIN_PATH = path(map.dots);
export const CANARY_PATH = path(map.canary.filter(([x]) => x > 20).concat(map.canary.filter(([x]) => x <= 20).map(([x, y]) => [x + 58, y])));
const CENTRES: Record<string, [number, number]> = { barcelona: [41.39, 2.17], madrid: [40.42, -3.7], mallorca: [39.62, 2.98] };
/** Rings of dots around each place, nearest first, so the light can travel outwards. */
export const NEAR: Record<string, string[]> = Object.fromEntries(Object.entries(CENTRES).map(([slug, at]) => {
  const [cx, cy] = xy(...at), far = map.dots.map((d) => [Math.hypot(d[0] - cx, d[1] - cy), d] as const);
  return [slug, [0, 1, 2, 3].map((r) => path(far.filter(([d]) => d >= r * 26 && d < (r + 1) * 26).map(([, d]) => d)))];
}));
/** The same drawing with one marked position: shows roughly where a home is. */
export function SpainMark({ lat, lng }: { lat: number; lng: number }) {
  const [x, y] = xy(lat, lng);
  return <svg viewBox={`${SPAIN_BOX.x} ${SPAIN_BOX.y} ${SPAIN_BOX.w} ${SPAIN_BOX.h}`} className="h-full w-full p-4" aria-hidden fill="none" strokeLinecap="round"><path d={SPAIN_PATH} stroke="var(--c-primary)" strokeWidth="8" opacity=".32" /><circle cx={x} cy={y} r="40" fill="var(--c-primary)" opacity=".16" /><circle cx={x} cy={y} r="14" fill="var(--c-primary)" stroke="#fff" strokeWidth="4" /></svg>;
}

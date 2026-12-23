import type { StyleSpecification } from "maplibre-gl";
/** Names for orientation on the drawn map: [name, lng, lat, smallest zoom, largest zoom]. */
export type Town = [string, number, number, number, number];
export type DrawnMap = { style: StyleSpecification; towns: Town[]; center: [number, number]; ink: string };
export const shapes = (rings: number[][][]) => ({ type: "geojson" as const, data: { type: "Feature" as const, properties: {}, geometry: { type: "MultiPolygon" as const, coordinates: rings.map((r) => [r]) } } });

import type { StyleSpecification } from "maplibre-gl";
import type { DrawnMap, Town } from "./drawn-map";
import regions from "./italy/detail.json";

const style: StyleSpecification = {
  version: 8, sources: { regions: { type: "geojson", data: regions as unknown as GeoJSON.FeatureCollection } },
  layers: [{ id: "around", type: "background", paint: { "background-color": "#e6e7ec" } }, { id: "land", type: "fill", source: "regions", paint: { "fill-color": "#ffffff" } }, { id: "borders", type: "line", source: "regions", paint: { "line-color": "#1f223e", "line-width": 1, "line-opacity": 0.45 } }],
};
const at = (list: [string, number, number][], from: number, to: number) => list.map(([n, x, y]) => [n, x, y, from, to] as Town);
const towns: Town[] = [
  ...at([["Rome", 12.48, 41.89], ["Milan", 9.19, 45.46], ["Venice", 12.33, 45.44], ["Naples", 14.25, 40.85], ["Turin", 7.68, 45.07], ["Bari", 16.87, 41.12], ["Palermo", 13.36, 38.12], ["Cagliari", 9.12, 39.22], ["Genoa", 8.93, 44.41], ["Bologna", 11.34, 44.49], ["Perugia", 12.39, 43.11], ["Ancona", 13.51, 43.61]], 4, 11),
  ...at([["Florence", 11.255, 43.77]], 0, 24),
  ...at([["Siena", 11.33, 43.318], ["Pisa", 10.4, 43.716], ["Lucca", 10.503, 43.843], ["Arezzo", 11.882, 43.463], ["Grosseto", 11.11, 42.76], ["Livorno", 10.31, 43.55]], 6.3, 24),
  ...at([["Greve", 11.317, 43.584], ["San Gimignano", 11.043, 43.467], ["Montepulciano", 11.787, 43.098], ["Pienza", 11.679, 43.077], ["Montalcino", 11.489, 43.058], ["Cortona", 11.987, 43.275], ["Volterra", 10.861, 43.402], ["Viareggio", 10.25, 43.867], ["Forte dei Marmi", 10.169, 43.96], ["Pietrasanta", 10.23, 43.96], ["Pitigliano", 11.67, 42.635], ["Orbetello", 11.21, 42.44], ["Portoferraio", 10.32, 42.813], ["Asciano", 11.56, 43.234], ["Anghiari", 12.055, 43.541], ["Barga", 10.48, 44.074], ["Fiesole", 11.293, 43.807], ["Castiglione della Pescaia", 10.882, 42.763]], 8.2, 24),
];
const map: DrawnMap = { style, towns, center: [12.4, 42.3], ink: "#1f223e" };
export default map;

import type { StyleSpecification } from "maplibre-gl";
import { shapes, type DrawnMap, type Town } from "./drawn-map";
import coast from "./mallorca.json";
import land from "./spain.json";

const style: StyleSpecification = {
  version: 8,
  sources: { coast: shapes([...(coast as number[][][]), ...(land.spain as number[][][])]), near: shapes(land.near as number[][][]) },
  layers: [{ id: "sea", type: "background", paint: { "background-color": "#e4f0f3" } }, { id: "near", type: "fill", source: "near", paint: { "fill-color": "#eef1f0" } }, { id: "land", type: "fill", source: "coast", paint: { "fill-color": "#fbf8f2" } }, { id: "shore", type: "line", source: "coast", paint: { "line-color": "#0f4c5c", "line-width": 1, "line-opacity": 0.55 } }],
};

const towns: Town[] = [
  ...([["Barcelona", 2.17, 41.39], ["Madrid", -3.7, 40.42], ["Mallorca", 2.95, 39.6]] as const).map(([n, x, y]) => [n, x, y, 0, 7.5] as Town),
  ...([["Valencia", -0.376, 39.47], ["Sevilla", -5.99, 37.39], ["Bilbao", -2.93, 43.26], ["Zaragoza", -0.88, 41.65], ["Málaga", -4.42, 36.72]] as const).map(([n, x, y]) => [n, x, y, 0, 9] as Town),
  ...([["Palma", 2.65, 39.585], ["Andratx", 2.42, 39.578], ["Sóller", 2.735, 39.75], ["Pollença", 3.0, 39.862], ["Alcúdia", 3.12, 39.84], ["Inca", 2.91, 39.72], ["Manacor", 3.21, 39.57], ["Santanyí", 3.13, 39.355], ["Llucmajor", 2.89, 39.49]] as const).map(([n, x, y]) => [n, x, y, 7.5, 24] as Town),
  ...([["Eixample", 2.163, 41.392], ["Old Town", 2.18, 41.381], ["Gràcia", 2.156, 41.405], ["Sarrià", 2.121, 41.4], ["Poblenou", 2.203, 41.401], ["Montjuïc", 2.158, 41.364], ["Salamanca", -3.679, 40.43], ["Chamberí", -3.703, 40.436], ["Retiro", -3.676, 40.409], ["Centro", -3.708, 40.415], ["Chamartín", -3.677, 40.46]] as const).map(([n, x, y]) => [n, x, y, 10, 24] as Town),
];
const map: DrawnMap = { style, towns, center: [-1, 40.3], ink: "#0f4c5c" };
export default map;

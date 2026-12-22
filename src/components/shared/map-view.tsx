"use client";
import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MapLibre, StyleSpecification } from "maplibre-gl";
import { useEffect, useRef } from "react";
import coast from "@/lib/geo/mallorca.json";
import { MAP_STYLE_URL } from "@/lib/env";

export type Pin = { id: string; lat: number; lng: number; label: string };
/** Our own coastline drawing: no third party is contacted. A tile provider is used only if configured and accepted by the visitor. */
const drawn: StyleSpecification = {
  version: 8,
  sources: { coast: { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: (coast as number[][][]).map((r) => [r]) } } } },
  layers: [{ id: "sea", type: "background", paint: { "background-color": "#e4f0f3" } }, { id: "land", type: "fill", source: "coast", paint: { "fill-color": "#fbf8f2" } }, { id: "shore", type: "line", source: "coast", paint: { "line-color": "#0f4c5c", "line-width": 1, "line-opacity": 0.55 } }],
};

/** Names for orientation on the drawn map. */
const TOWNS: [string, number, number][] = [["Palma", 2.65, 39.585], ["Andratx", 2.42, 39.578], ["Sóller", 2.735, 39.75], ["Pollença", 3.0, 39.862], ["Alcúdia", 3.12, 39.84], ["Inca", 2.91, 39.72], ["Manacor", 3.21, 39.57], ["Santanyí", 3.13, 39.355], ["Llucmajor", 2.89, 39.49]];

export default function MapView({ pins, active, onSelect, tiles, radiusKm, className }: { pins: Pin[]; active?: string | null; onSelect?: (ids: string[]) => void; tiles: boolean; radiusKm?: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null), map = useRef<MapLibre | null>(null), select = useRef(onSelect), redraw = useRef<(() => void) | null>(null), current = useRef(active);
  useEffect(() => { select.current = onSelect; });
  useEffect(() => { current.current = active; redraw.current?.(); }, [active]);
  const key = JSON.stringify(pins);
  useEffect(() => {
    let gone = false, m: MapLibre;
    void import("maplibre-gl").then((lib) => {
      if (gone || !box.current) return;
      lib.setWorkerUrl(new URL("maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).toString());
      const list = JSON.parse(key) as Pin[];
      m = map.current = new lib.Map({ container: box.current, style: tiles && MAP_STYLE_URL ? MAP_STYLE_URL : structuredClone(drawn), center: [2.9, 39.62], zoom: 8, minZoom: 6, maxZoom: tiles && MAP_STYLE_URL ? 13 : 11.5, attributionControl: tiles && MAP_STYLE_URL ? { compact: true } : false, cooperativeGestures: !!radiusKm, dragRotate: false });
      m.addControl(new lib.NavigationControl({ showCompass: false }), "top-right");
      m.touchZoomRotate.disableRotation();
      if (radiusKm && list[0]) { m.jumpTo({ center: [list[0].lng, list[0].lat], zoom: 9 }); }
      else if (list.length) { const b = new lib.LngLatBounds(); list.forEach((p) => b.extend([p.lng, p.lat])); m.fitBounds(b, { padding: 70, maxZoom: 10.5, duration: 0 }); }
      if (!(tiles && MAP_STYLE_URL)) for (const [name, lng, lat] of TOWNS) { const el = document.createElement("span"); el.className = "map-town"; el.textContent = name; el.setAttribute("aria-hidden", "true"); new lib.Marker({ element: el, anchor: "top" }).setLngLat([lng, lat]).addTo(m); }
      const markers = new Map<string, import("maplibre-gl").Marker>();
      m.on("load", () => {
        if (radiusKm && list[0]) {
          const p = list[0], ring = Array.from({ length: 65 }, (_, i) => { const a = (i / 64) * 2 * Math.PI; return [p.lng + (radiusKm / (111.32 * Math.cos((p.lat * Math.PI) / 180))) * Math.cos(a), p.lat + (radiusKm / 110.57) * Math.sin(a)]; });
          m.addSource("zone", { type: "geojson", data: { type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [ring] } } });
          m.addLayer({ id: "zone", type: "fill", source: "zone", paint: { "fill-color": "#0f4c5c", "fill-opacity": 0.18 } });
          m.addLayer({ id: "zone-line", type: "line", source: "zone", paint: { "line-color": "#0f4c5c", "line-width": 1.5 } });
          return;
        }
        m.addSource("pins", { type: "geojson", cluster: true, clusterRadius: 46, clusterMaxZoom: 24, data: { type: "FeatureCollection", features: list.map((p) => ({ type: "Feature", properties: { id: p.id, label: p.label }, geometry: { type: "Point", coordinates: [p.lng, p.lat] } })) } });
        m.addLayer({ id: "pins", type: "circle", source: "pins", paint: { "circle-radius": 1, "circle-opacity": 0 } });
        const draw = () => {
          if (!m.isSourceLoaded("pins")) return;
          const seen = new Set<string>();
          for (const f of m.querySourceFeatures("pins")) {
            const pr = f.properties as { cluster?: boolean; cluster_id: number; point_count: number; id: string; label: string }, k = pr.cluster ? `c${pr.cluster_id}` : pr.id;
            if (seen.has(k)) continue;
            seen.add(k);
            if (!markers.has(k)) {
              const at = (f.geometry as GeoJSON.Point).coordinates as [number, number], el = document.createElement("button");
              el.type = "button"; el.className = "map-pin"; el.textContent = pr.cluster ? `${pr.point_count} homes` : pr.label; el.dataset.id = pr.cluster ? "" : pr.id;
              el.addEventListener("click", async (e) => {
                e.stopPropagation();
                if (!pr.cluster) return select.current?.([pr.id]);
                const src = m.getSource("pins") as GeoJSONSource, leaves = await src.getClusterLeaves(pr.cluster_id, 50, 0), zoom = await src.getClusterExpansionZoom(pr.cluster_id);
                // Homes in the same area share a marker position on purpose, so list them instead of zooming for ever.
                if (zoom > m.getMaxZoom() || leaves.length <= 3) select.current?.(leaves.map((l) => String(l.properties!.id))); else m.easeTo({ center: at, zoom });
              });
              markers.set(k, new lib.Marker({ element: el }).setLngLat(at).addTo(m));
            }
          }
          for (const [k, mk] of markers) if (!seen.has(k)) { mk.remove(); markers.delete(k); } else mk.getElement().classList.toggle("is-active", !!current.current && mk.getElement().dataset.id === current.current);
        };
        redraw.current = draw;
        m.on("render", draw);
      });
    });
    return () => { gone = true; redraw.current = null; m?.remove(); };
  }, [key, tiles, radiusKm]);
  return <div className={className} role="region" aria-label="Map"><div ref={box} className="size-full" /></div>;
}

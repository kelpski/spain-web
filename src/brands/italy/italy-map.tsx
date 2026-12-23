"use client";
import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { useSay } from "@/components/shared/words";
import { cn } from "@/lib/cn";
import { COUNTRY, frame, type Box } from "@/lib/geo/italy";
import type { MapData, MapPlace } from "./map-data";

const key = (act: () => void) => (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); act(); } };
const still = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Two short lines read better on a small area than one long one. */
/** “Siena and the Crete Senesi” is “Siena” on the map: short enough to read, and the full name is in the button. */
const short = (name: string) => name.split(/ (?:and|et|y|и) /)[0];
/** Largest places first. A name that would lie over another one moves a line up or down, and is left out when that doesn't help. */
function readable(list: MapPlace[], size: number) {
  const taken: number[][] = [];
  return [...list].sort((a, b) => b.box[2] * b.box[3] - a.box[2] * a.box[3]).flatMap((p) => {
    const [x, y0] = p.at, w = short(p.name).length * size * 0.27;
    for (const step of [0, -1.3, 1.3, -2]) {
      const y = y0 + step * size, r = [x - w, y - size * 0.6, x + w, y + size * 0.6];
      if (!taken.some((t) => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1])) { taken.push(r); return [{ ...p, at: [x, y] as [number, number] }]; }
    }
    return [];
  });
}
/**
 * The country with its regions, or one region with its areas. `zoom` is the slug of the open region, or empty for all of Italy.
 * Mouse, touch and keyboard all work on the shapes; regions without homes answer with `onQuiet`.
 */
export function ItalyMap({ data, zoom, region, area, onRegion, onArea, onQuiet, onSettled, svg, className }: {
  data: MapData; zoom: string; region: string; area: string; onRegion: (slug: string) => void; onArea: (slug: string) => void; onQuiet?: (name: string) => void; onSettled?: () => void; svg?: RefObject<SVGSVGElement | null>; className?: string;
}) {
  const _ = useSay(), own = useRef<SVGSVGElement>(null), ref = svg ?? own, open = data.regions.find((r) => r.slug === zoom), target = open ? frame(open.box) : COUNTRY;
  const view = useRef<Box>(target), settled = useRef(onSettled), [width, setWidth] = useState(430), [first] = useState(target.join(" "));
  useEffect(() => { settled.current = onSettled; });
  const to = target.join(" ");
  useEffect(() => {
    const el = ref.current!, a = view.current, b = to.split(" ").map(Number) as Box, ms = a.join(" ") === to || still() ? 0 : 480;
    let id = 0, t0 = 0;
    const step = (now: number) => {
      t0 ||= now;
      const t = ms ? Math.min(1, (now - t0) / ms) : 1, k = 1 - (1 - t) ** 3;
      view.current = a.map((v, i) => v + (b[i] - v) * k) as Box;
      el.setAttribute("viewBox", view.current.map(Math.round).join(" "));
      if (t < 1) id = requestAnimationFrame(step); else settled.current?.();
    };
    id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [to, ref, region, area]);
  useEffect(() => { const el = ref.current!, o = new ResizeObserver(() => { setWidth(el.clientWidth || 430); settled.current?.(); }); o.observe(el); return () => o.disconnect(); }, [ref]);
  const unit = target[2] / width, size = 14.5 * unit;
  const shape = (p: MapPlace, on: boolean, act: () => void, what: string) => <path key={p.id} d={p.d} className={cn("place", on && "is-on")} role="button" tabIndex={0} aria-pressed={on} aria-label={`${p.name}, ${what}`} onClick={act} onKeyDown={key(act)}><title>{p.name}</title></path>;
  const label = (p: MapPlace) => <text key={p.id} x={p.at[0]} y={p.at[1] + size * 0.35} fontSize={size}>{short(p.name)}</text>;
  const say = (n: number) => (n ? _.n("{n} home|{n} homes", n) : _("no homes listed yet"));
  return (
    <svg ref={ref} viewBox={first} className={cn("it-map", className)} style={{ aspectRatio: `${COUNTRY[2]} / ${COUNTRY[3]}` }} role="group" aria-label={open ? _("Map: {place}", { place: open.name }) : _("Map of Italy")}>
      {!open && data.quiet.map((q) => <path key={q.name} d={q.d} className="quiet" data-hint={onQuiet ? "" : undefined} onClick={onQuiet && (() => onQuiet(q.name))}><title>{_("{place}: no homes yet", { place: _(q.name) })}</title></path>)}
      {!open && data.regions.map((r) => shape(r, r.slug === region, () => onRegion(r.slug), say(r.count)))}
      {!open && data.regions.length > 1 && readable(data.regions.filter((r) => r.slug !== region), size).map(label)}
      {open && <g className="fade-in">{open.rest && <path d={open.rest} className="quiet"><title>{_("Elsewhere in {place}", { place: open.name })}</title></path>}{open.areas.map((a) => shape(a, a.slug === area, () => onArea(a.slug), say(a.count)))}{readable(open.areas.filter((a) => a.slug !== area), size).map(label)}</g>}
    </svg>
  );
}
/** Where a point of the map is on the screen, measured from the top left of `inside`. */
export function onScreen(svg: SVGSVGElement, [x, y]: [number, number], inside: HTMLElement): [number, number] {
  const m = svg.getScreenCTM(), b = inside.getBoundingClientRect();
  if (!m) return [0, 0];
  return [m.a * x + m.e - b.left, m.d * y + m.f - b.top];
}

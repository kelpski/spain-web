"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Credit } from "@/components/shared/bits";
import { Photo } from "@/components/shared/photo";
import { cn } from "@/lib/cn";
import { money } from "@/lib/format";
import { track } from "@/lib/track";
import type { Img } from "@/lib/types";
import { SearchBar, type AreaOption, type SearchHome } from "./search-bar";
import { OUTLINES, outlineAt, SPAIN_BOX, spot } from "./spain-map";

export type AtlasPlace = { slug: string; name: string; lead: string; hero: Img | null; count: number; from: number | null; lat: number; lng: number };

/** The homepage opening: a drawn map of Spain. Choosing a place colours it, runs a line to its photograph and fills in the search below. */
export function Atlas({ lang, places, areas, homes, copy, image }: { lang: string; places: AtlasPlace[]; areas: AreaOption[]; homes: SearchHome[]; copy: { label?: string; headline: string; text: string }; image: Img | null }) {
  const [active, setActive] = useState<string | null>(places[0]?.slug ?? null), [hover, setHover] = useState<string | null>(null);
  // Photographs of the other places load once somebody shows interest. The last one stays underneath until the next has arrived.
  const [warm, setWarm] = useState(false), [last, setLast] = useState<string | null>(null), [line, setLine] = useState<{ w: number; h: number; d: string; x: number; y: number } | null>(null);
  const frame = useRef<HTMLDivElement>(null), map = useRef<HTMLDivElement>(null), card = useRef<HTMLDivElement>(null);
  const pick = (slug: string | null) => { setWarm(true); if (slug !== active) setLast(active ?? ""); setActive(slug); if (slug) track("Place", { place: slug }); };
  const now = places.find((p) => p.slug === active), at = now ? spot(now.lat, now.lng) : null, own = places.map((p) => outlineAt(p.lat, p.lng));
  const homesText = (p: AtlasPlace) => (p.count ? `${p.count} ${p.count === 1 ? "home" : "homes"}${p.from ? `, from ${money(p.from)}` : ""}` : "Ask us about homes here");
  const ax = at?.x, ay = at?.y;
  useEffect(() => {
    const draw = () => {
      if (ax === undefined || ay === undefined || !frame.current || !map.current || !card.current) return setLine(null);
      const f = frame.current.getBoundingClientRect(), m = map.current.getBoundingClientRect(), c = card.current.getBoundingClientRect();
      const x = m.left - f.left + (m.width * ax) / 100, y = m.top - f.top + (m.height * ay) / 100, ex = c.left - f.left, ey = c.top - f.top + 38;
      const turn = Math.max(x + 12, ex - Math.min(70, Math.abs(ey - y)));
      setLine({ w: f.width, h: f.height, d: `M${x} ${y}H${turn}L${ex} ${ey}`, x, y });
    };
    draw();
    const o = new ResizeObserver(draw); if (frame.current) o.observe(frame.current); if (card.current) o.observe(card.current);
    return () => o.disconnect();
  }, [ax, ay]);
  const photo = "(min-width: 1024px) 85vw, 130vw";
  return (
    <section onPointerEnter={() => setWarm(true)} onFocus={() => setWarm(true)}>
      <div ref={frame} className="relative bg-sand lg:grid lg:min-h-[min(50rem,calc(100svh-8.5rem))] lg:grid-cols-[47fr_53fr]">
        <div className="flex flex-col px-5 pt-6 md:px-10 lg:pb-8 lg:pr-6 lg:pt-10 xl:pt-28 atlas-side">
          {copy.label && <p className="mb-2 font-semibold">{copy.label}</p>}
          <h1 className="t-hero max-w-[11ch]">{copy.headline}</h1>
          <p className="mt-3 max-w-[27rem] text-muted lg:text-[1.0625rem]">{copy.text}</p>
          <div ref={map} className="relative mx-auto my-4 w-full max-w-[25rem] sm:max-w-[32rem] lg:my-auto lg:max-w-[min(37rem,50svh)]">
            <svg viewBox={`${SPAIN_BOX.x} ${SPAIN_BOX.y} ${SPAIN_BOX.w} ${SPAIN_BOX.h}`} className="block w-full" aria-hidden>
              <path d={OUTLINES.filter((_, i) => !own.includes(i)).join("")} className="atlas-land" />
              {places.map((p, i) => own[i] >= 0 && <path key={p.slug} d={OUTLINES[own[i]]} onClick={() => pick(p.slug)} onPointerEnter={() => setHover(p.slug)} onPointerLeave={() => setHover(null)} className={cn("atlas-place", active === p.slug && "is-on", hover === p.slug && "is-hover")} />)}
              {at && <circle cx={SPAIN_BOX.x + (at.x * SPAIN_BOX.w) / 100} cy={SPAIN_BOX.y + (at.y * SPAIN_BOX.h) / 100} r="7" fill="#fff" stroke="var(--c-primary)" strokeWidth="4" className="lg:hidden" />}
            </svg>
          </div>
          <div role="group" aria-label="Places" className="-mx-5 flex gap-2 overflow-x-auto px-5 py-4 [scrollbar-width:none] md:-mx-10 md:px-10 lg:mx-0 lg:flex-wrap lg:justify-center lg:overflow-visible lg:px-0 lg:pb-0">
            {places.map((p) => <button key={p.slug} type="button" aria-pressed={active === p.slug} aria-controls="place" onClick={() => pick(p.slug)} onPointerEnter={() => setHover(p.slug)} onPointerLeave={() => setHover(null)} className="min-h-11 shrink-0 rounded-button border-[1.5px] border-primary px-4 font-semibold transition-colors hover:bg-white aria-pressed:border-action aria-pressed:bg-action aria-pressed:text-white">{p.name}</button>)}
          </div>
        </div>
        <div className="relative h-[21rem] overflow-hidden bg-primary sm:h-[26rem] lg:h-auto">
          <div aria-hidden className="absolute inset-0 isolate">
            {(!now || !now.hero || warm) && <Photo img={image} alt="" sizes={photo} className={cn("!animate-none transition-opacity duration-600", now?.hero ? (last === "" ? "opacity-100" : "opacity-0") : "z-[1] opacity-100")} />}
            {places.map((p, i) => p.hero && (i === 0 || warm) && <Photo key={p.slug} img={p.hero} alt="" priority={i === 0} sizes={photo} className={cn("!animate-none transition-opacity duration-600", active === p.slug ? "z-[1] opacity-100" : last === p.slug ? "opacity-100" : "opacity-0")} />)}
          </div>
          <div className="absolute inset-x-0 top-0 h-40 bg-linear-to-b from-primary/85 to-transparent max-xl:hidden" aria-hidden />
          <Credit top text={(now?.hero ?? image)?.credit} className="xl:bottom-2 xl:top-auto" />
          <div ref={card} id="place" aria-live="polite" className="absolute bottom-0 left-0 right-9 bg-white px-5 pb-3 pt-4 sm:right-auto sm:w-[23.5rem] lg:px-7 lg:pb-4 lg:pt-6">
            <h2 className="text-[1.75rem] leading-none lg:text-[2.125rem]">{now ? now.name : "Spain"}</h2>
            <p className="mt-2 leading-snug">{now ? now.lead : "Choose a place on the map, or search all of them."}</p>
            <p className="mt-2 font-semibold">{now ? homesText(now) : `${places.reduce((n, p) => n + p.count, 0)} homes in ${places.length} places`}</p>
            <Link href={now ? `/${lang}/${now.slug}/` : `/${lang}/areas/`} className="link mt-0.5 inline-flex min-h-11 items-center">{now ? `Explore ${now.name}` : "See all areas"}</Link>
          </div>
        </div>
        {line && <svg key={active} viewBox={`0 0 ${line.w} ${line.h}`} className="pointer-events-none absolute inset-0 size-full max-lg:hidden" aria-hidden><path d={line.d} pathLength={1} className="atlas-line" /><circle cx={line.x} cy={line.y} r="5" fill="#fff" stroke="var(--c-primary)" strokeWidth="2.5" /></svg>}
      </div>
      <SearchBar lang={lang} areas={areas} places={places} homes={homes} region={active ?? undefined} onRegion={pick} />
    </section>
  );
}

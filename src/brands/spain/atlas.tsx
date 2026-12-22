"use client";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { Credit } from "@/components/shared/bits";
import { Photo } from "@/components/shared/photo";
import { cn } from "@/lib/cn";
import { money } from "@/lib/format";
import { track } from "@/lib/track";
import type { Img } from "@/lib/types";
import { SearchBar, type AreaOption } from "./search-bar";
import { NEAR, SPAIN_BOX, SPAIN_PATH, CANARY_PATH, spot } from "./spain-dots";

export type AtlasPlace = { slug: string; name: string; lead: string; hero: Img | null; count: number; from: number | null; lat: number; lng: number };

/** The homepage opening: Spain as a map of lights. Choosing a place changes the photograph, the map and the search below. */
export function Atlas({ lang, places, areas, copy, image }: { lang: string; places: AtlasPlace[]; areas: AreaOption[]; copy: { label?: string; headline: string; text: string }; image: Img | null }) {
  const [active, setActive] = useState<string | null>(null);
  // Photographs of the other places load once somebody shows interest, so the first view stays light.
  const [warm, setWarm] = useState(false);
  const pick = (slug: string) => { const next = active === slug ? null : slug; setWarm(true); setActive(next); if (next) track("Place", { place: next }); };
  const now = places.find((p) => p.slug === active), at = now && spot(now.lat, now.lng);
  const homes = (p: AtlasPlace) => (p.count ? `${p.count} ${p.count === 1 ? "home" : "homes"}${p.from ? ` from ${money(p.from)}` : ""}` : "Ask us about homes here");
  return (
    <section className="relative" onPointerEnter={() => setWarm(true)} onFocus={() => setWarm(true)}>
      <div className="on-dark relative overflow-hidden bg-night text-white">
        <div className="atlas-photo absolute inset-0" aria-hidden>
          <Photo img={image} alt="" priority sizes="(min-width: 1024px) 70vw, 100vw" className={cn("transition-opacity duration-700", active && "opacity-0")} />
          {warm && places.map((p) => p.hero && <Photo key={p.slug} img={p.hero} alt="" sizes="(min-width: 1024px) 70vw, 100vw" className={cn("!animate-none transition-opacity duration-700", active === p.slug ? "opacity-100" : "opacity-0")} />)}
        </div>
        <Credit top text={(now ? now.hero : image)?.credit} />
        <div className="wrap relative grid gap-x-10 pb-16 pt-8 md:pb-28 lg:min-h-[min(46rem,82svh)] lg:grid-cols-12 lg:grid-rows-[1fr_auto_1fr] lg:pt-10">
          <div className="lg:col-span-5 lg:row-start-1 lg:self-end">
            {copy.label && <p className="t-label mb-3">{copy.label}</p>}
            <h1 className="t-hero max-w-[12ch]">{copy.headline}</h1>
            <p className="t-body mt-4 max-w-[30rem] text-white/90 md:mt-5 lg:text-xl">{copy.text}</p>
          </div>
          <div className="relative mt-4 lg:col-span-7 lg:col-start-6 lg:row-span-3 lg:row-start-1 lg:mt-0 lg:self-center">
            <div className="atlas-map relative mx-auto w-full max-w-[26rem] sm:max-w-[34rem] lg:max-w-none" style={{ aspectRatio: `${SPAIN_BOX.w}/${SPAIN_BOX.h}`, transformOrigin: at ? `${at.x}% ${at.y}%` : "70% 45%", "--zoom": at ? 1.14 : 1 } as React.CSSProperties}>
              <svg viewBox={`${SPAIN_BOX.x} ${SPAIN_BOX.y} ${SPAIN_BOX.w} ${SPAIN_BOX.h}`} className="absolute inset-0 size-full" aria-hidden fill="none" strokeLinecap="round">
                <path d={SPAIN_PATH + CANARY_PATH} stroke="#fff" strokeWidth="6.5" opacity=".62" />
                {places.map((p) => NEAR[p.slug] && <g key={p.slug} stroke="var(--c-accent)" className="transition-opacity duration-500" opacity={active === p.slug ? 1 : 0}>{NEAR[p.slug].map((d, i) => <path key={i} d={d} strokeWidth={12 - i * 2.4} className={active === p.slug ? "atlas-wave" : undefined} style={{ animationDelay: `${i * 90}ms` }} />)}</g>)}
              </svg>
              {places.map((p) => { const s = spot(p.lat, p.lng), on = active === p.slug; return (
                <button key={p.slug} type="button" tabIndex={-1} aria-hidden onClick={() => pick(p.slug)} className="group absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
                  <span className="grid size-11 place-items-center"><span className={cn("atlas-pin block size-4 rounded-full border-2 border-white bg-accent transition-transform duration-300 group-hover:scale-125", on && "scale-150")} /></span>
                  <span className={cn("absolute top-1/2 -translate-y-1/2 whitespace-nowrap rounded-md px-2.5 py-1 text-sm font-bold transition-colors duration-300 lg:text-base", p.slug === "madrid" ? "right-9" : p.slug === "mallorca" ? "left-1/2 top-[3.3rem] -translate-x-1/2" : "right-9", on ? "bg-accent text-ink" : "bg-night/85 text-white group-hover:bg-white group-hover:text-ink")}>{p.name}</span>
                </button>); })}
            </div>
          </div>
          <ul className="mt-6 divide-y divide-white/20 border-y border-white/20 lg:col-span-5 lg:row-start-2 lg:mt-7">
            {places.map((p) => { const on = active === p.slug; return (
              <li key={p.slug} className={cn("relative transition-colors duration-300 before:absolute before:inset-y-0 before:left-0 before:w-1 before:origin-top before:bg-accent before:transition-transform before:duration-300", on ? "bg-night/60 before:scale-y-100" : "before:scale-y-0")}>
                <button type="button" aria-expanded={on} aria-controls={`place-${p.slug}`} onClick={() => pick(p.slug)} className="flex min-h-14 w-full items-center justify-between gap-4 px-4 text-left transition-colors hover:bg-night/60"><span className="text-xl font-bold tracking-[-0.02em] lg:text-2xl">{p.name}</span><span className="text-[15px] text-white/85">{homes(p)}</span></button>
                <div id={`place-${p.slug}`} className="atlas-more" data-open={on} inert={!on}><div className="overflow-hidden"><div className="px-4 pb-4"><p className="max-w-[44ch] text-white/90">{p.lead}</p>
                  <Link href={`/${lang}/${p.slug}/`} className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-accent underline-offset-4 hover:underline">Explore {p.name}<ArrowRight size={18} strokeWidth={2} aria-hidden /></Link></div></div></div>
              </li>); })}
          </ul>
        </div>
      </div>
      <div className="wrap relative -mt-8 md:-mt-14"><SearchBar lang={lang} areas={areas} places={places} region={active ?? undefined} /></div>
    </section>
  );
}

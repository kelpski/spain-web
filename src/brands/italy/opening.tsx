"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Photo } from "@/components/shared/photo";
import { Credit } from "@/components/shared/bits";
import { cn } from "@/lib/cn";
import { money } from "@/lib/format";
import { vocabulary } from "@/lib/options";
import { track } from "@/lib/track";
import type { Img } from "@/lib/types";
import { homesText, matching, PLURALS, searchHref, useChoice, type Home } from "./choice";
import { ItalyMap, onScreen } from "./italy-map";
import type { MapData } from "./map-data";

const chip = "min-h-11 shrink-0 rounded-button border-[1.5px] border-primary px-4 text-[15px] font-semibold aria-pressed:bg-primary aria-pressed:text-white";

/** The opening screen: the map of Italy, a line to the photograph of the chosen place, and the search written as a sentence. */
export function Opening({ lang, data, headline, image, homes, complete }: { lang: string; data: MapData; headline: string; image: Img | null; homes: Home[]; complete: boolean }) {
  const { choice, choose } = useChoice(), [zoom, setZoom] = useState(""), [quiet, setQuiet] = useState(""), [line, setLine] = useState<{ d: string; x: number; y: number } | null>(null);
  const stage = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), card = useRef<HTMLDivElement>(null), router = useRouter();
  const region = data.regions.find((r) => r.slug === choice.region), area = region?.areas.find((a) => a.slug === choice.area), place = area ?? region;
  const spot = area ? (zoom ? area.at : null) : region && !zoom ? region.at : null, X = spot?.[0], Y = spot?.[1];
  const draw = () => {
    if (X === undefined || Y === undefined || !svg.current || !card.current || !stage.current || window.innerWidth < 1024) return setLine(null);
    const [x, y] = onScreen(svg.current, [X, Y], stage.current), b = stage.current.getBoundingClientRect(), c = card.current.getBoundingClientRect(), tx = c.left - b.left, ty = c.top - b.top + 34;
    setLine({ x, y, d: `M${x} ${y}H${Math.max(x, tx - 44)}L${tx} ${ty}` });
  };
  const openRegion = (slug: string) => { const r = data.regions.find((x) => x.slug === slug); setQuiet(""); setLine(null); choose({ region: slug, area: "" }); setZoom(r && r.areas.length ? slug : ""); track("Map", { place: slug }); };
  const pickArea = (slug: string, from = choice.region) => { setQuiet(""); setLine(null); choose({ region: from, area: slug }); setZoom(from); track("Map", { place: slug }); };
  const whole = () => { setLine(null); setZoom(""); choose({ area: "" }); };
  const types = vocabulary("italy").types, prices = vocabulary("italy").prices, found = matching(homes, { ...choice, setting: "" }, data.regions, data.regions.flatMap((r) => r.areas));
  const hero = place?.hero ?? region?.hero ?? image, key = `${zoom}|${choice.region}|${choice.area}`;
  return (
    <>
      <section className="relative bg-pale" aria-label="Choose a place">
        <div ref={stage} className="relative mx-auto lg:grid lg:h-[max(41rem,min(80svh,52rem))] lg:grid-cols-[47%_53%]">
          <div className="relative px-5 pt-5 md:px-10 lg:px-0 lg:pl-[max(2.5rem,calc((100vw-90rem)/2+4rem))] lg:pt-32">
            <h1 className="t-hero relative z-10 max-w-[8.4em] lg:pointer-events-none">{headline}</h1>
            <div className="mx-auto mt-2 w-[min(17.5rem,76vw)] sm:w-80 lg:absolute lg:bottom-5 lg:right-6 lg:mt-0 lg:w-[min(27rem,68%,calc(min(80svh,52rem)*.56))]">
              <ItalyMap data={data} zoom={zoom} region={choice.region} area={choice.area} onRegion={openRegion} onArea={(a) => pickArea(a)} onQuiet={setQuiet} onSettled={draw} svg={svg} key="map" />
            </div>
            {zoom && <button type="button" onClick={whole} className="absolute right-4 top-4 z-10 inline-flex min-h-11 items-center gap-1.5 rounded-button bg-white px-4 text-[15px] font-semibold md:right-8 lg:bottom-6 lg:left-[max(2.5rem,calc((100vw-90rem)/2+4rem))] lg:right-auto lg:top-auto"><ArrowLeft size={17} aria-hidden />All of Italy</button>}
            <div className="lg:hidden">
              {data.regions.length > 1 && <div className="it-row -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 md:-mx-10 md:px-10" role="group" aria-label="Regions">{data.regions.map((r) => <button key={r.id} type="button" className={chip} aria-pressed={r.slug === choice.region} onClick={() => openRegion(r.slug)}>{r.name}</button>)}</div>}
              {region && region.areas.length > 0 && <div className="it-row -mx-5 flex gap-2 overflow-x-auto px-5 py-3 md:-mx-10 md:px-10" role="group" aria-label={`Areas of ${region.name}`}><button type="button" className={chip} aria-pressed={!area} onClick={() => { choose({ area: "" }); }}>All of {region.name}</button>{region.areas.map((a) => <button key={a.id} type="button" className={chip} aria-pressed={a.slug === choice.area} onClick={() => pickArea(a.slug)}>{a.name}</button>)}</div>}
            </div>
          </div>
          <div className="relative h-80 overflow-hidden bg-primary sm:h-[26rem] lg:h-auto">
            <Photo key={hero?.path} img={hero} alt={hero?.alt} priority={hero === data.regions[0]?.hero} sizes="(min-width: 1024px) 53vw, 100vw" />
            <div className="absolute inset-x-0 top-0 hidden h-36 bg-linear-to-b from-[#1f223ecc] to-transparent lg:block" aria-hidden />
            <Credit text={hero?.credit} />
            {(place || quiet) && (
              <div ref={card} className="absolute bottom-0 left-0 w-[calc(100%-2.5rem)] max-w-[25rem] bg-white px-5 pb-4 pt-4 lg:px-7 lg:pb-6 lg:pt-5" aria-live="polite">
                {quiet ? <><h2 className="t-sub">{quiet}</h2><p className="mt-1.5 text-[15px] text-muted">No homes here yet. If this is where you want to live, tell us and we&apos;ll write when that changes.</p><div className="mt-2 flex gap-x-5"><a href="#enquire" className="link inline-flex min-h-11 items-center">Tell us</a><button type="button" className="link min-h-11" onClick={() => setQuiet("")}>Back{place ? ` to ${place.name}` : ""}</button></div></>
                  : place && <><h2 className="t-sub">{place.name}</h2>{place.text && <p className="mt-1.5 text-[15px] leading-snug text-muted max-sm:line-clamp-2">{place.text}</p>}
                    <p className="mt-2 font-semibold">{place.count ? `${homesText(place.count)}${place.from ? `, from ${money(place.from)}` : ""}` : "No homes listed yet"}</p>
                    <div className="flex flex-wrap gap-x-5"><Link href={`/${lang}/${region!.slug}/${area ? `${area.slug}/` : ""}`} className="link inline-flex min-h-11 items-center text-[15px]">Living in {place.name.split(" and ")[0]}</Link>
                      {!area && !zoom && region!.areas.length > 0 && <button type="button" className="link min-h-11 text-[15px] max-lg:hidden" onClick={() => openRegion(region!.slug)}>See its {region!.areas.length} areas</button>}</div></>}
              </div>)}
          </div>
          {line && !quiet && <svg key={key} className="it-line pointer-events-none absolute inset-0 z-20 hidden size-full lg:block" aria-hidden><path pathLength={1} d={line.d} /><circle cx={line.x} cy={line.y} r={4.5} /></svg>}
        </div>
      </section>
      <form role="search" aria-label="Find a home" action={`/${lang}/properties/`} className="on-dark bg-primary text-white" onSubmit={(e) => { e.preventDefault(); track("Search", { area: choice.area || choice.region || "all", type: choice.type || "all" }); router.push(searchHref(lang, { ...choice, setting: "" })); }}>
        <div className="wrap it-head flex flex-wrap items-center gap-x-3 gap-y-1 py-5 text-[1.4375rem] font-medium leading-tight lg:py-7 lg:text-[1.75rem]">
          <span>Show me</span>
          <select aria-label="Kind of home" name="type" className="it-choice" value={choice.type} onChange={(e) => choose({ type: e.target.value })}><option value="">any kind of home</option>{Object.keys(types).map((k) => <option key={k} value={k}>{PLURALS[k]}</option>)}</select>
          <span>in</span>
          <select aria-label="Place" className="it-choice" value={choice.area ? `a:${choice.region}:${choice.area}` : choice.region ? `r:${choice.region}` : ""} onChange={(e) => { const [k, r, a] = e.target.value.split(":"); setQuiet(""); if (k === "a") pickArea(a, r); else { setLine(null); setZoom(""); choose({ region: r ?? "", area: "" }); } }}>
            <option value="">all of Italy</option>{data.regions.map((r) => (r.areas.length ? <optgroup key={r.id} label={r.name}><option value={`r:${r.slug}`}>all of {r.name}</option>{r.areas.map((a) => <option key={a.id} value={`a:${r.slug}:${a.slug}`}>{a.name}</option>)}</optgroup> : <option key={r.id} value={`r:${r.slug}`}>{r.name}</option>))}</select>
          <span>up to</span>
          <select aria-label="Highest price" name="maxPrice" className="it-choice" value={choice.max} onChange={(e) => choose({ max: e.target.value })}><option value="">any price</option>{prices.map((n) => <option key={n} value={n}>{money(n)}</option>)}</select>
          <button type="submit" className={cn("min-h-[3.125rem] rounded-button bg-action px-7 font-sans text-[1.0625rem] font-semibold tracking-normal transition-colors hover:bg-action-dark max-lg:mt-3 max-lg:w-full lg:ml-auto")}><span aria-live="polite">{complete ? (found.length ? `Show ${homesText(found.length)}` : "No homes yet: see similar") : "Show homes"}</span></button>
        </div>
      </form>
    </>
  );
}

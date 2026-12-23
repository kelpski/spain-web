"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowDown, ArrowLeft } from "lucide-react";
import { Photo } from "@/components/shared/photo";
import { Credit } from "@/components/shared/bits";
import { useSay } from "@/components/shared/words";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/format";
import { dict } from "@/lib/i18n";
import { track } from "@/lib/track";
import type { Img } from "@/lib/types";
import { cn } from "@/lib/cn";
import { useChoice } from "./choice";
import { CountryMap, onScreen } from "./country-map";
import type { MapData } from "./map-data";

const chip = "min-h-11 shrink-0 rounded-button border-[1.5px] border-primary px-4 text-[15px] font-semibold aria-pressed:bg-primary aria-pressed:text-white";

/** The opening screen: the map of the country and a line to the photograph of the chosen place. Choosing a place here filters the homes below. */
export function Opening({ site, lang, data, headline, image }: { site: string; lang: string; data: MapData; headline: string; image: Img | null }) {
  const { filters, change } = useChoice(), _ = useSay(), t = dict(lang, site).search, one = filters.area.length === 1 ? filters.area[0] : "";
  // The map shows what the filter says. With no place chosen it points at the main region.
  const chosen = data.regions.find((r) => (filters.area.length ? r.areas.some((a) => a.slug === filters.area[0]) : r.slug === filters.region)), region = chosen ?? data.regions[0], zoom = chosen?.areas.length ? chosen.slug : "", area = region?.areas.find((a) => a.slug === one), place = area ?? region;
  const key = `${zoom}|${region?.slug}|${one}`, [asked, setAsked] = useState({ name: "", key: "" }), quiet = asked.key === key ? asked.name : "", [drawn, setLine] = useState<{ key: string; d: string; x: number; y: number } | null>(null), line = drawn?.key === key ? drawn : null;
  const stage = useRef<HTMLDivElement>(null), svg = useRef<SVGSVGElement>(null), card = useRef<HTMLDivElement>(null);
  const spot = area ? (zoom ? area.at : null) : region && !zoom ? region.at : null, X = spot?.[0], Y = spot?.[1];
  const draw = () => {
    if (X === undefined || Y === undefined || !svg.current || !card.current || !stage.current || window.innerWidth < 1024) return setLine(null);
    const [x, y] = onScreen(svg.current, [X, Y], stage.current), b = stage.current.getBoundingClientRect(), c = card.current.getBoundingClientRect(), tx = c.left - b.left, ty = c.top - b.top + 34;
    setLine({ key, x, y, d: `M${x} ${y}H${Math.max(x, tx - 44)}L${tx} ${ty}` });
  };
  const pick = (patch: { region?: string; area?: string }) => { setAsked({ name: "", key: "" }); change({ region: patch.area ? undefined : patch.region, area: patch.area ? [patch.area] : [] }); track("Map", { place: patch.area ?? patch.region ?? "all" }); };
  const hero = place?.hero ?? region?.hero ?? image, count = place?.count ?? 0;
  return (
    <section className="relative bg-pale" aria-label={_("Choose a place")}>
      <div ref={stage} className="relative mx-auto lg:grid lg:h-[max(34rem,min(74svh,46rem))] lg:grid-cols-[47%_53%]">
        <div className="relative px-5 pt-6 md:px-10 lg:px-0 lg:pl-[max(2.5rem,calc((100vw-90rem)/2+4rem))] lg:pt-12">
          <h1 className="t-hero relative z-10 max-w-[8.4em] lg:pointer-events-none">{headline}</h1>
          <div className={cn("mx-auto mt-2 lg:absolute lg:bottom-5 lg:right-6 lg:mt-0", data.country[2] > data.country[3] ? "w-[min(26rem,88vw)] lg:w-[min(40rem,88%,calc((min(74svh,46rem)-13rem)*1.32))]" : "w-[min(16rem,70vw)] sm:w-72 lg:w-[min(25rem,66%,calc(min(74svh,46rem)*.6))]")}>
            <CountryMap data={data} zoom={zoom} region={region?.slug ?? ""} area={one} onRegion={(s) => pick({ region: s })} onArea={(s) => pick({ area: s })} onQuiet={(name) => setAsked({ name, key })} onSettled={draw} svg={svg} key="map" />
          </div>
          {chosen && <button type="button" onClick={() => pick({})} className="absolute right-4 top-4 z-10 inline-flex min-h-11 items-center gap-1.5 rounded-button bg-white px-4 text-[15px] font-semibold md:right-8 lg:bottom-6 lg:left-[max(2.5rem,calc((100vw-90rem)/2+4rem))] lg:right-auto lg:top-auto"><ArrowLeft size={17} aria-hidden />{t.everywhere}</button>}
          <div className="pb-3 lg:hidden">
            {data.regions.length > 1 && <div className="it-row -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 md:-mx-10 md:px-10" role="group" aria-label={_("Regions")}>{data.regions.map((r) => <button key={r.id} type="button" className={chip} aria-pressed={r.slug === chosen?.slug} onClick={() => pick({ region: r.slug })}>{r.name}</button>)}</div>}
            {region && region.areas.length > 0 && <div className="it-row -mx-5 mt-3 flex gap-2 overflow-x-auto px-5 md:-mx-10 md:px-10" role="group" aria-label={_("Areas of {place}", { place: region.name })}>{region.areas.map((a) => <button key={a.id} type="button" className={chip} aria-pressed={a.slug === one} onClick={() => pick({ area: a.slug })}>{a.name}</button>)}</div>}
          </div>
        </div>
        <div className="relative h-72 overflow-hidden bg-primary sm:h-96 lg:h-auto">
          <Photo key={hero?.path} img={hero} alt={hero?.alt} priority={hero === data.regions[0]?.hero} sizes="(min-width: 1024px) 53vw, 100vw" />
          <Credit text={hero?.credit} className="max-sm:bottom-auto max-sm:top-2" />
          {(place || quiet) && (
            <div ref={card} className="absolute bottom-0 left-0 w-[calc(100%-2.5rem)] max-w-[25rem] bg-white px-5 pb-4 pt-4 lg:px-7 lg:pb-6 lg:pt-5" aria-live="polite">
              {quiet ? <><h2 className="t-sub">{_(quiet)}</h2><p className="mt-1.5 text-[15px] text-muted">{_("No homes here yet. If this is where you want to live, tell us and we'll write when that changes.")}</p><div className="mt-2 flex gap-x-5"><Link href={`/${lang}/contact-us/`} className="link inline-flex min-h-11 items-center">{_("Tell us")}</Link><button type="button" className="link min-h-11" onClick={() => setAsked({ name: "", key: "" })}>{_("Back")}</button></div></>
                : place && <><h2 className="t-sub">{place.name}</h2>{place.text && <p className="mt-1.5 text-[15px] leading-snug text-muted max-sm:line-clamp-2">{place.text}</p>}
                  {place.from != null && <p className="mt-2 text-[15px]">{_("Homes from {price}", { price: money(place.from, "EUR", lang) })}</p>}
                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">{count ? <Button asChild size="sm"><a href="#homes">{t.show(count)}<ArrowDown size={16} aria-hidden /></a></Button> : <p className="font-semibold">{_("No homes listed yet")}</p>}<Link href={`/${lang}/${region!.slug}/${area ? `${area.slug}/` : ""}`} className="link inline-flex min-h-11 items-center text-[15px]">{_("What it's like")}</Link></div></>}
            </div>)}
        </div>
        {line && !quiet && <svg key={key} className="it-line pointer-events-none absolute inset-0 z-20 hidden size-full lg:block" aria-hidden><path pathLength={1} d={line.d} /><circle cx={line.x} cy={line.y} r={4.5} /></svg>}
      </div>
    </section>
  );
}

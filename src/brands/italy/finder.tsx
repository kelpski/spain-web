"use client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { money } from "@/lib/format";
import { vocabulary } from "@/lib/options";
import type { Property } from "@/lib/types";
import { homesText, matching, searchHref, useChoice, type PlaceRef } from "./choice";
import { PropertyCard } from "./property-card";

const pill = "inline-flex min-h-11 cursor-pointer items-center rounded-button border border-control bg-white px-4 text-[15px] font-medium transition-colors hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary";
/** Three questions with the answers beside them. The rules are the search page's own, so the link always leads to the same homes. */
export function Finder({ lang, homes, complete, regions, areas, settings }: { lang: string; homes: Property[]; complete: boolean; regions: PlaceRef[]; areas: PlaceRef[]; settings: { slug: string; name: string }[] }) {
  const { choice, choose } = useChoice(), { types, prices } = vocabulary("italy"), found = matching(homes, choice, regions, areas), n = found.length;
  const kinds = Object.entries(types).filter(([k]) => homes.some((h) => h.type === k)), place = areas.find((a) => a.slug === choice.area)?.name ?? regions.find((r) => r.slug === choice.region)?.name ?? "Italy";
  const ask = (name: "setting" | "type" | "max", legend: string, any: string, options: [string, string][]) => (
    <fieldset><legend className="mb-3 text-lg font-semibold">{legend}</legend><div className="flex flex-wrap gap-2">{([["", any], ...options] as [string, string][]).map(([v, l]) => <label key={v} className={pill}><input type="radio" name={`finder-${name}`} className="sr-only" checked={choice[name] === v} onChange={() => choose({ [name]: v })} />{l}</label>)}</div></fieldset>);
  return (
    <div className="grid gap-x-16 gap-y-10 lg:grid-cols-12">
      <div className="space-y-8 lg:col-span-5">
        {settings.length > 0 && ask("setting", "Where would you like to wake up?", "Anywhere", settings.map((s) => [s.slug, s.name]))}
        {kinds.length > 1 && ask("type", "In what kind of home?", "Any kind", kinds)}
        {ask("max", "Up to what price?", "Any price", [...new Set([prices[2], prices[3], prices[5], prices[7], Number(choice.max) || prices[7]])].sort((a, b) => a - b).map((p) => [String(p), money(p)]))}
      </div>
      <div className="lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-x-6 border-t-2 border-primary pt-3"><p role="status" className="t-sub">{n ? `${homesText(n)} in ${place}` : `Nothing in ${place} matches yet`}</p>
          {(choice.setting || choice.type || choice.max) && <button type="button" className="link min-h-11 text-[15px]" onClick={() => choose({ setting: "", type: "", max: "" })}>Start again</button>}</div>
        {n === 0 ? <div className="mt-5"><p className="t-body max-w-xl text-muted">Try another kind of home or a higher price. Or tell us what you want: we also ask agencies about homes that aren&apos;t listed here.</p><Button asChild className="mt-6"><Link href="#enquire">Tell us what you want</Link></Button></div>
          : <ul className="mt-6 grid gap-x-8 gap-y-10 sm:grid-cols-2">{found.slice(0, 4).map((p, i) => <li key={p.id} className={i > 1 ? "fade-in max-sm:hidden" : "fade-in"}><PropertyCard p={p} place={areas.find((a) => a.id === p.area_id)?.name ?? ""} lang={lang} sizes="(min-width: 1024px) 27vw, (min-width: 640px) 46vw, 100vw" /></li>)}</ul>}
        {n > 0 && <div className="mt-10"><Button asChild variant="outline"><Link href={searchHref(lang, choice)}>{!complete ? "See them all" : n === 1 ? "See this home in the search" : `See all ${n} homes`}</Link></Button></div>}
      </div>
    </div>
  );
}

"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { money } from "@/lib/format";
import { PRICE_STEPS } from "@/lib/options";
import { toQuery } from "@/lib/search";
import type { Property } from "@/lib/types";
import { CARD_SIZES, GRID, PropertyCard } from "./property-card";

type Opt = { slug: string; name: string };
export type FinderHome = Pick<Property, "id" | "region_id" | "area_id" | "price" | "lifestyle_slugs">;
const pill = "inline-flex min-h-11 cursor-pointer items-center rounded-brand border border-[#8fa1a9] px-4 text-[15px] font-semibold transition-colors hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary";

/** Answers three questions and shows the matching homes at once. Every answer uses the same rules as the search page it links to. */
export function Finder({ lang, homes, total, places, lifestyles, areaNames }: { lang: string; homes: Property[]; total: number; places: (Opt & { id: string })[]; lifestyles: Opt[]; areaNames: Record<string, string> }) {
  const [region, setRegion] = useState(""), [life, setLife] = useState(""), [step, setStep] = useState(PRICE_STEPS.length);
  const max = PRICE_STEPS[step] as number | undefined, id = places.find((p) => p.slug === region)?.id, touched = !!region || !!life || max !== undefined;
  const found = homes.filter((h) => (!region || h.region_id === id) && (!life || h.lifestyle_slugs.includes(life)) && (max === undefined || (h.price !== null && h.price <= max)));
  const n = touched ? found.length : total, href = `/${lang}/properties/${toQuery({ region: region || undefined, lifestyle: life || undefined, maxPrice: max, area: [], type: [] })}`;
  const choice = (name: string, legend: string, value: string, set: (v: string) => void, any: string, opts: Opt[]) => (
    <fieldset><legend className="mb-3 font-bold">{legend}</legend><div className="flex flex-wrap gap-2">{[{ slug: "", name: any }, ...opts].map((o) => <label key={o.slug} className={pill}><input type="radio" name={name} className="sr-only" checked={value === o.slug} onChange={() => set(o.slug)} />{o.name}</label>)}</div></fieldset>);
  return (
    <div>
      <div className="grid gap-x-12 gap-y-7 rounded-brand bg-pale p-5 md:p-8 lg:grid-cols-2">
        {choice("finder-place", "Where?", region, setRegion, "Anywhere", places)}
        <div><label htmlFor="finder-max" className="flex items-baseline justify-between gap-4 font-bold">Up to what price?<output htmlFor="finder-max" className="text-xl tracking-[-0.02em] text-primary">{max === undefined ? "No limit" : money(max)}</output></label>
          <input id="finder-max" type="range" min={0} max={PRICE_STEPS.length} step={1} value={step} onChange={(e) => setStep(Number(e.target.value))} aria-valuetext={max === undefined ? "No limit" : money(max)} className="range mt-3" style={{ "--at": `${(step / PRICE_STEPS.length) * 100}%` } as React.CSSProperties} /></div>
        <div className="lg:col-span-2">{choice("finder-life", "What kind of life?", life, setLife, "Any", lifestyles)}</div>
      </div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4"><p role="status" className="text-xl font-bold tracking-[-0.02em]">{n === 0 ? "No homes match yet" : touched ? `${n} ${n === 1 ? "home matches" : "homes match"}` : `${n} homes for sale`}</p>
        {touched && <button type="button" onClick={() => { setRegion(""); setLife(""); setStep(PRICE_STEPS.length); }} className="link min-h-11">Start again</button>}</div>
      {n === 0 ? <div className="mt-4 rounded-brand border border-line p-6 md:p-10"><p className="t-body max-w-2xl">Try a higher price or another place. You can also tell us what you want, and we&apos;ll ask our local agencies.</p><Button asChild className="mt-6"><Link href="#enquire">Tell us what you want</Link></Button></div>
        : <div className={cn("mt-6", GRID)}>{found.slice(0, 6).map((p, i) => <div key={p.id} className={cn("fade-in", i > 2 && "max-sm:hidden")}><PropertyCard p={p} place={[areaNames[p.area_id ?? ""], places.find((x) => x.id === p.region_id)?.name].filter(Boolean).join(", ")} lang={lang} sizes={CARD_SIZES} /></div>)}</div>}
      {n > 0 && <div className="mt-12"><Button asChild variant="outline"><Link href={href}>{n > 6 || touched ? `See ${n === 1 ? "this home" : `all ${n} homes`}` : "View all homes"}</Link></Button></div>}
    </div>
  );
}

"use client";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { dict } from "@/lib/i18n";
import { PRICE_STEPS, TYPES } from "@/lib/options";
import { money } from "@/lib/format";
import { toQuery } from "@/lib/search";
import { track } from "@/lib/track";
import type { Property } from "@/lib/types";

export type AreaOption = { id: string; slug: string; name: string; region: string };
export type SearchHome = Pick<Property, "area_id" | "price" | "type"> & { region: string };
type Place = { slug: string; name: string };
const WHOLE = "all-", FULL = 300;
const kind = (k: string, label: string) => { const l = label.split(" / ")[0].toLowerCase(); return k === "land" ? l : `${/^[aeiou]/.test(l) ? "an" : "a"} ${l}`; };
/** The search as one sentence. `region` follows what is chosen elsewhere on the page, and `onRegion` tells the page what was chosen here. */
export function SearchBar({ lang, areas, places, homes, region, onRegion }: { lang: string; areas: AreaOption[]; places: Place[]; homes: SearchHome[]; region?: string; onRegion?: (slug: string | null) => void }) {
  const t = dict(lang).search, router = useRouter(), one = places.length === 1;
  const start = region && !one ? WHOLE + region : "";
  const [v, set] = useState({ area: start, type: "", max: "" }), [seen, setSeen] = useState(start);
  if (seen !== start) { setSeen(start); set({ ...v, area: start }); }
  const whole = v.area.startsWith(WHOLE) ? v.area.slice(WHOLE.length) : one ? places[0].slug : undefined, area = areas.find((a) => a.slug === v.area), max = Number(v.max) || undefined;
  // Same rules as the search page, so the button never promises a different number.
  const n = homes.filter((h) => (area ? h.area_id === area.id : !whole || h.region === whole) && (!v.type || h.type === v.type) && (!max || (h.price !== null && h.price <= max))).length;
  const pick = (patch: Partial<typeof v>) => {
    set({ ...v, ...patch });
    const value = patch.area; if (value === undefined || one || !onRegion) return;
    const r = value.startsWith(WHOLE) ? value.slice(WHOLE.length) : areas.find((a) => a.slug === value)?.region ?? null;
    setSeen(r ? WHOLE + r : ""); onRegion(r);
  };
  // A choice made while the page was still loading counts too.
  const form = useRef<HTMLFormElement>(null), early = useEffectEvent(() => {
    const f = new FormData(form.current!), now = { area: String(f.get("area") ?? ""), type: String(f.get("type") ?? ""), max: String(f.get("maxPrice") ?? "") };
    if (now.area !== v.area || now.type !== v.type || now.max !== v.max) pick(now.area === v.area ? { type: now.type, max: now.max } : now);
  });
  useEffect(() => early(), []);
  const menu = (key: keyof typeof v, label: string, children: React.ReactNode) => <select aria-label={label} name={key === "max" ? "maxPrice" : key} value={v[key]} onChange={(e) => pick({ [key]: e.target.value })} className="say">{children}</select>;
  const options = (slug: string) => areas.filter((a) => a.region === slug).map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>);
  return (
    <form ref={form} action={`/${lang}/properties/`} role="search" aria-label={t.submit} className="on-dark bg-primary text-white"
      onSubmit={(e) => { e.preventDefault(); track("Search", { area: v.area || "all", type: v.type || "all" }); router.push(`/${lang}/properties/${toQuery({ region: area ? undefined : whole, area: area ? [area.slug] : [], type: v.type ? [v.type] : [], maxPrice: max })}`); }}>
      <div className="wrap flex flex-wrap items-center gap-x-10 gap-y-5 py-5 lg:py-7">
        <div className="font-head flex flex-1 flex-wrap items-baseline gap-x-3 gap-y-1.5 text-[1.4375rem] leading-tight md:text-[1.625rem]">
          <span className="flex max-w-full items-baseline gap-3 whitespace-nowrap">{t.showMe}{menu("type", t.type, <><option value="">{t.anyKind}</option>{Object.entries(TYPES).map(([k, l]) => <option key={k} value={k}>{kind(k, l)}</option>)}</>)}</span>
          <span className="flex max-w-full items-baseline gap-3 whitespace-nowrap">{t.in}{menu("area", one ? t.area : t.where, one ? <><option value="">{places[0].name}</option>{options(places[0].slug)}</>
            : <><option value="">{t.everywhere.toLowerCase().replace("spain", "Spain")}</option>{places.map((p) => <optgroup key={p.slug} label={p.name}><option value={WHOLE + p.slug}>{p.name}</option>{options(p.slug)}</optgroup>)}</>)}</span>
          <span className="flex max-w-full items-baseline gap-3 whitespace-nowrap">{t.upTo}{menu("max", t.maxPrice, <><option value="">{t.anyPrice}</option>{PRICE_STEPS.map((x) => <option key={x} value={x}>{money(x)}</option>)}</>)}</span>
        </div>
        <Button type="submit" className="min-h-[3.125rem] px-7 text-[1.0625rem] hover:bg-white hover:text-primary max-sm:w-full"><span aria-live="polite">{homes.length < FULL ? t.show(n) : t.submit}</span></Button>
      </div>
    </form>
  );
}

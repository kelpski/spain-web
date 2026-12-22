"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Euro, House, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { dict } from "@/lib/i18n";
import { PRICE_STEPS, TYPES } from "@/lib/options";
import { money } from "@/lib/format";
import { toQuery } from "@/lib/search";
import { track } from "@/lib/track";

export type AreaOption = { slug: string; name: string; region: string };
type Place = { slug: string; name: string };
const WHOLE = "all-";
/** With several places the first field offers each place and its areas. `region` follows what is chosen elsewhere on the page. */
export function SearchBar({ lang, areas, places, region }: { lang: string; areas: AreaOption[]; places: Place[]; region?: string }) {
  const t = dict(lang).search, router = useRouter(), one = places.length === 1;
  const start = region && !one ? WHOLE + region : "";
  const [v, set] = useState({ area: start, type: "", max: "" }), [seen, setSeen] = useState(start);
  if (seen !== start) { setSeen(start); set({ ...v, area: start }); }
  const cell = "relative flex items-center gap-3 px-4 py-2.5 md:px-5 md:py-3";
  const sel = "select w-full bg-transparent pr-6 text-[1.0625rem] font-semibold leading-7 outline-none [background-position:right_0_center]";
  const field = (key: keyof typeof v, label: string, Icon: typeof House, children: React.ReactNode) => (
    <div className={cell}><Icon size={22} strokeWidth={1.5} className="shrink-0 text-primary" aria-hidden />
      <label className="block min-w-0 flex-1 text-sm text-muted">{label}<select name={key === "max" ? "maxPrice" : key} value={v[key]} onChange={(e) => set({ ...v, [key]: e.target.value })} className={`${sel} block text-ink`}>{children}</select></label></div>
  );
  const whole = v.area.startsWith(WHOLE) ? v.area.slice(WHOLE.length) : undefined, area = whole ? "" : v.area;
  const options = (slug: string) => areas.filter((a) => a.region === slug).map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>);
  return (
    <form action={`/${lang}/properties/`} role="search" aria-label={t.submit} className="rounded-brand border border-line bg-white md:grid md:grid-cols-[1fr_1fr_1fr_auto]"
      onSubmit={(e) => { e.preventDefault(); track("Search", { area: v.area || "all", type: v.type || "all" }); router.push(`/${lang}/properties/${toQuery({ region: area ? undefined : whole ?? (one ? places[0].slug : undefined), area: area ? [area] : [], type: v.type ? [v.type] : [], maxPrice: Number(v.max) || undefined })}`); }}>
      <div className="contents divide-line max-md:block max-md:divide-y md:[&>div:not(:first-child)]:before:absolute md:[&>div:not(:first-child)]:before:inset-y-4 md:[&>div:not(:first-child)]:before:left-0 md:[&>div:not(:first-child)]:before:w-px md:[&>div:not(:first-child)]:before:bg-line">
        {field("area", one ? t.area : t.where, MapPin, one ? <><option value="">{t.allAreas}</option>{options(places[0].slug)}</>
          : <><option value="">{t.everywhere}</option>{places.map((p) => <optgroup key={p.slug} label={p.name}><option value={WHOLE + p.slug}>{t.allOf(p.name)}</option>{options(p.slug)}</optgroup>)}</>)}
        {field("type", t.type, House, <><option value="">{t.allTypes}</option>{Object.entries(TYPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</>)}
        {field("max", t.maxPrice, Euro, <><option value="">{t.noMax}</option>{PRICE_STEPS.map((n) => <option key={n} value={n}>{money(n)}</option>)}</>)}
      </div>
      <div className="p-2.5"><Button type="submit" className="h-full w-full px-7"><Search size={19} strokeWidth={2} aria-hidden />{t.submit}</Button></div>
    </form>
  );
}

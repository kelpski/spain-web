"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { LayoutGrid, Map as MapIcon, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import { money } from "@/lib/format";
import { dict } from "@/lib/i18n";
import { SORTS, vocabulary } from "@/lib/options";
import { useSay } from "./words";
import { FEATURE_KEYS, toQuery, wantedFeatures, type Chip, type Filters } from "@/lib/search";
import { track } from "@/lib/track";

type Opt = { slug: string; name: string };
/** On the search page every change opens an address. On a page that has the homes already, `onChange` and `counter` answer at once. */
type Props = { onChange?: (f: Filters) => void; counter?: (f: Filters) => number | null; site?: string; lang: string; filters: Filters; total: number; chips: Chip[]; regions: Opt[]; areas: (Opt & { region: string })[]; lifestyles: Opt[]; features: Opt[] };
/** The five features Spain filters by keep their own word in the address; all others share one. */
const toggleFeature = (f: Filters, slug: string): Partial<Filters> => {
  const key = (Object.keys(FEATURE_KEYS) as (keyof typeof FEATURE_KEYS)[]).find((k) => FEATURE_KEYS[k] === slug), have = f.feature ?? [];
  if (key) return { [key]: f[key] ? undefined : true };
  return { feature: have.includes(slug) ? have.filter((x) => x !== slug) : [...have, slug] };
};
const pill = "flex min-h-11 cursor-pointer select-none items-center rounded-button border border-field px-4 text-[15px] font-medium transition-colors hover:border-primary has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary";

export function FilterBar({ onChange, counter, site = "spain", lang, filters, total, chips, regions, areas, lifestyles, features }: Props) {
  const t = dict(lang, site).search, _ = useSay(), italy = site === "italy", { types, conditions, prices: PRICE_STEPS } = vocabulary(site), router = useRouter();
  const [busy, start] = useTransition();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const [count, setCount] = useState<number | null>(total);
  const base = `/${lang}/properties/`;
  const go = (f: Filters) => { track("Search", { filters: toQuery({ ...f, page: 1 }) || "none" }); if (onChange) return onChange(f); start(() => router.push(base + toQuery(f), { scroll: false })); };
  const quick = (patch: Partial<Filters>) => go({ ...filters, page: 1, ...patch });
  const d = (patch: Partial<Filters>) => setDraft((x) => ({ ...x, page: 1, ...patch }));
  const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  const latest = useRef(0);
  // The button in the panel always tells how many homes the current choices would show.
  useEffect(() => {
    if (!open || counter) return;
    const n = ++latest.current, timer = setTimeout(() => {
      fetch(`/api/properties/count/${toQuery({ ...draft, page: 1, view: "grid" })}`).then((r) => r.json()).then((b) => { if (n === latest.current) setCount(b.total); }).catch(() => { if (n === latest.current) setCount(null); });
    }, 200);
    return () => clearTimeout(timer);
  }, [draft, open, counter]);
  const n = counter ? counter(draft) : count;
  const show = () => { setDraft(filters); setCount(total); setOpen(true); };
  const sel = "field min-h-11 py-1.5 text-[15px]";
  const priceSelect = (value: number | undefined, on: (n?: number) => void, empty: string, label: string) => {
    const steps = value && !PRICE_STEPS.includes(value) ? [...PRICE_STEPS, value].sort((a, b) => a - b) : PRICE_STEPS;
    return <select aria-label={label} className={sel} value={value ?? ""} onChange={(e) => on(Number(e.target.value) || undefined)}><option value="">{empty}</option>{steps.map((n) => <option key={n} value={n}>{money(n, "EUR", lang)}</option>)}</select>;
  };
  // Italian land is entered in hectares and kept in square metres, like everywhere else.
  const numberInput = (k: "minLiving" | "maxLiving" | "minLand" | "maxLand", label: string) => { const per = italy && k.endsWith("Land") ? 10000 : 1; return <label className="block text-sm text-muted">{label}<input className="field mt-1" type="number" inputMode={per > 1 ? "decimal" : "numeric"} min={0} step={per > 1 ? 0.1 : 1} value={draft[k] ? draft[k] / per : ""} onChange={(e) => d({ [k]: Number(e.target.value) > 0 ? Math.round(Number(e.target.value) * per) : undefined })} /></label>; };
  const group = (title: string, body: React.ReactNode) => <fieldset className="border-b border-line py-5 first:pt-0 last:border-0"><legend className="mb-3 float-left w-full text-base font-bold">{title}</legend><div className="clear-both">{body}</div></fieldset>;
  const checks = (opts: Opt[], on: (s: string) => boolean, change: (s: string) => void) => <div className="flex flex-wrap gap-2">{opts.map((o) => <label key={o.slug} className={pill}><input type="checkbox" className="sr-only" checked={on(o.slug)} onChange={() => change(o.slug)} />{o.name}</label>)}</div>;
  const steps = (k: "beds" | "baths") => <div className="flex flex-wrap gap-2">{[0, 1, 2, 3, 4, 5].map((n) => <label key={n} className={cn(pill, "min-w-12 justify-center px-3")}><input type="radio" name={k} className="sr-only" checked={(draft[k] ?? 0) === n} onChange={() => d({ [k]: n || undefined })} />{n ? `${n}+` : t.any}</label>)}</div>;

  return (
    <div className="sticky top-16 z-20 border-y border-line bg-white lg:top-20">
      <div className="wrap flex items-center gap-2 py-3" aria-busy={busy}>
        <div className={cn("hidden flex-1 gap-2 lg:grid", italy ? "grid-cols-5" : "grid-cols-4")}>
          <select aria-label={t.where} className={sel} value={filters.area.length === 1 ? filters.area[0] : filters.area.length ? "*" : filters.region ? `all-${filters.region}` : ""} onChange={(e) => { const x = e.target.value; if (x !== "*") quick(x.startsWith("all-") ? { region: x.slice(4), area: [] } : { region: undefined, area: x ? [x] : [] }); }}>
            <option value="">{regions.length > 1 ? t.everywhere : t.allAreas}</option>{filters.area.length > 1 && <option value="*">{_.n("{n} area|{n} areas", filters.area.length)}</option>}{regions.map((r) => <optgroup key={r.slug} label={r.name}><option value={`all-${r.slug}`}>{t.allOf(r.name)}</option>{areas.filter((a) => a.region === r.slug).map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}</optgroup>)}</select>
          <select aria-label={t.type} className={sel} value={filters.type.length === 1 ? filters.type[0] : filters.type.length ? "*" : ""} onChange={(e) => e.target.value !== "*" && quick({ type: e.target.value ? [e.target.value] : [] })}>
            <option value="">{t.allTypes}</option>{filters.type.length > 1 && <option value="*">{_.n("{n} type|{n} types", filters.type.length)}</option>}{Object.entries(types).map(([k, l]) => <option key={k} value={k}>{_(l)}</option>)}</select>
          {priceSelect(filters.maxPrice, (n) => quick({ maxPrice: n }), t.noMax, t.maxPrice)}
          <select aria-label={t.beds} className={sel} value={filters.beds ?? ""} onChange={(e) => quick({ beds: Number(e.target.value) || undefined })}><option value="">{t.beds}: {t.any.toLowerCase()}</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{_("{n}+ bedrooms", { n })}</option>)}</select>
          {italy && <select aria-label={t.baths} className={sel} value={filters.baths ?? ""} onChange={(e) => quick({ baths: Number(e.target.value) || undefined })}><option value="">{t.baths}: {t.any.toLowerCase()}</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{_("{n}+ bathrooms", { n })}</option>)}</select>}
        </div>
        <Button variant="outline" size="sm" className="max-lg:flex-1" onClick={show}><SlidersHorizontal size={18} strokeWidth={1.75} aria-hidden /><span className="lg:hidden">{t.filters}</span><span className="max-lg:hidden">{t.more}</span>{chips.length > 0 && <span className="grid size-6 place-items-center rounded-full bg-primary text-xs text-white">{chips.length}<span className="sr-only"> {_("active")}</span></span>}</Button>
        {!onChange && <div className="flex rounded-button border border-field p-0.5" role="group" aria-label={_("View")}>
          {([["grid", t.grid, LayoutGrid], ["map", t.map, MapIcon]] as const).map(([v, label, Icon]) => (
            <button key={v} type="button" aria-pressed={filters.view === v} onClick={() => filters.view !== v && go({ ...filters, view: v, page: 1 })} className={cn("flex min-h-10 items-center gap-1.5 rounded-button px-3 text-[15px] font-semibold transition-colors", filters.view === v ? "bg-primary text-white" : "hover:bg-pale")}><Icon size={17} strokeWidth={1.75} aria-hidden />{label}</button>
          ))}
        </div>}
      </div>
      <Sheet open={open} onOpenChange={setOpen} title={t.filters} side="right" closeLabel={dict(lang, site).close} footer={
        <div className="flex gap-3"><Button variant="ghost" onClick={() => setDraft({ area: [], type: [], condition: [], sort: draft.sort, page: 1, view: draft.view })} className="px-3 text-[15px]">{t.clear}</Button>
          <Button className="flex-1" onClick={() => { setOpen(false); go(draft); }}><span aria-live="polite">{n === null ? t.submit : t.show(n)}</span></Button></div>}>
        {regions.length > 1 && group(t.region, <select aria-label={t.region} className="field" value={draft.region ?? ""} onChange={(e) => d({ region: e.target.value || undefined, area: [] })}><option value="">{t.any}</option>{regions.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}</select>)}
        {group(t.area, <div className="grid gap-4">{regions.filter((r) => !draft.region || r.slug === draft.region).map((r) => <div key={r.slug}>{!draft.region && regions.length > 1 && <p className="mb-2 text-sm text-muted">{r.name}</p>}{checks(areas.filter((a) => a.region === r.slug), (s) => draft.area.includes(s), (s) => d({ area: toggle(draft.area, s) }))}</div>)}</div>)}
        {group(t.price, <div className="grid grid-cols-2 gap-3">{priceSelect(draft.minPrice, (n) => d({ minPrice: n }), _("No minimum"), _("Minimum price"))}{priceSelect(draft.maxPrice, (n) => d({ maxPrice: n }), t.noMax, t.maxPrice)}</div>)}
        {group(t.type, checks(Object.entries(types).map(([slug, name]) => ({ slug, name: _(name) })), (s) => draft.type.includes(s), (s) => d({ type: toggle(draft.type, s) })))}
        {group(t.beds, steps("beds"))}{group(t.baths, steps("baths"))}
        {group(t.living, <div className="grid grid-cols-2 gap-3">{numberInput("minLiving", t.from)}{numberInput("maxLiving", t.to)}</div>)}
        {group(t.land, <div className="grid grid-cols-2 gap-3">{numberInput("minLand", t.from)}{numberInput("maxLand", t.to)}</div>)}
        {group(t.condition, checks(Object.entries(conditions).map(([slug, name]) => ({ slug, name: _(name) })), (s) => draft.condition.includes(s), (s) => d({ condition: toggle(draft.condition, s) })))}
        {italy ? features.length > 0 && group(t.features, checks(features.map((x) => ({ slug: x.slug, name: _(x.name) })), (s) => wantedFeatures(draft).includes(s), (s) => d(toggleFeature(draft, s)))) : group(t.features, checks(Object.entries(FEATURE_KEYS).map(([k, slug]) => ({ slug: k, name: features.find((f) => f.slug === slug)?.name ?? slug })), (k) => !!draft[k as keyof typeof FEATURE_KEYS], (k) => d({ [k]: draft[k as keyof typeof FEATURE_KEYS] ? undefined : true })))}
        {lifestyles.length > 0 && group(t.lifestyle, <select aria-label={t.lifestyle} className="field" value={draft.lifestyle ?? ""} onChange={(e) => d({ lifestyle: e.target.value || undefined })}><option value="">{t.any}</option>{lifestyles.map((l) => <option key={l.slug} value={l.slug}>{l.name}</option>)}</select>)}
      </Sheet>
    </div>
  );
}
export function SortSelect({ lang, filters, onChange }: { lang: string; filters: Filters; onChange?: (f: Filters) => void }) {
  const router = useRouter(), _ = useSay(), go = (f: Filters) => (onChange ? onChange(f) : router.push(`/${lang}/properties/${toQuery(f)}`, { scroll: false }));
  return <label className="flex items-center gap-2 text-[15px] text-muted"><span className="max-sm:sr-only">{_("Sort by")}</span><select className="field min-h-11 w-auto py-1.5 text-[15px]" value={filters.sort} onChange={(e) => go({ ...filters, page: 1, sort: e.target.value as Filters["sort"] })}>{Object.entries(SORTS).map(([k, l]) => <option key={k} value={k}>{_(l)}</option>)}</select></label>;
}
export { X as RemoveIcon };

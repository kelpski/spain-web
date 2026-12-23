"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { RememberSearch } from "@/components/shared/back-link";
import { FilterBar, RemoveIcon, SortSelect } from "@/components/shared/filters";
import { MapResults } from "@/components/shared/map-results";
import { useSay } from "@/components/shared/words";
import { Button } from "@/components/ui/button";
import * as italy from "@/brands/italy/property-card";
import * as spain from "@/brands/spain/property-card";
import { dict } from "@/lib/i18n";
import { activeChips, parseFilters, toQuery, type Names } from "@/lib/search";
import type { Area, Lifestyle, Property, Region } from "@/lib/types";
import { find, load } from "./search";

/** The search page of the static preview. The real one is src/app/s/[site]/[lang]/properties/page.tsx. */
export function PreviewSearch({ site, headings, lang, homes, regions, areas, lifestyles, features }: { site: string; headings: Record<string, string>; lang: string; privacyHref: string | null; homes: Property[]; regions: Region[]; areas: Area[]; lifestyles: Lifestyle[]; features: { slug: string; name: string }[] }) {
  const q = useSearchParams(), ready = useSyncExternalStore(() => () => {}, () => true, () => false);
  const { CARD_SIZES, GRID, PropertyCard } = site === "italy" ? italy : spain;
  const _ = useSay(), [seen, setSeen] = useState({ query: "", n: 12 });
  load({ homes, areas, regions });
  const f = parseFilters(ready ? Object.fromEntries(q) : {}, site), t = dict(lang, site).search, items = find(f), map = f.view === "map", base = `/${lang}/properties/`, query = toQuery(f), shown = site !== "italy" || map ? items.length : seen.query === query ? seen.n : 12;
  const names = (l: { slug: string; name: string }[]) => Object.fromEntries(l.map((x) => [x.slug, x.name]));
  const all: Names = { regions: names(regions), areas: names(areas), lifestyles: names(lifestyles), features: Object.fromEntries(features.map((x) => [x.slug, _(x.name)])) }, chips = activeChips(f, all, site, _), place = (id: string | null) => areas.find((a) => a.id === id)?.name ?? "";
  const go = (to: string) => ({ href: base + to, onClick: (e: React.MouseEvent) => { e.preventDefault(); window.history.pushState(null, "", process.env.NEXT_PUBLIC_PREVIEW_BASE + base + to); } });
  return <><RememberSearch />
    <div className={`wrap ${map ? "py-4" : "pb-6 pt-8 md:pb-8 md:pt-12"}`}><h1 className={map ? "t-sub" : "t-page"}>{headings[f.region ?? ""] ?? headings[""]}</h1></div>
    <FilterBar site={site} key={toQuery(f)} lang={lang} filters={f} total={items.length} chips={chips} features={features} lifestyles={lifestyles} regions={regions.filter((r) => r.status === "published")} areas={areas.map((a) => ({ slug: a.slug, name: a.name, region: regions.find((r) => r.id === a.region_id)?.slug ?? "" }))} />
    <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4"><div className="flex flex-wrap items-center gap-2"><p className="mr-2 text-lg font-bold" role="status">{t.results(items.length)}</p>
      {chips.map((x) => <Link key={x.key} {...go(toQuery(x.without))} className="inline-flex min-h-10 items-center gap-1.5 rounded-brand bg-pale pl-3 pr-2 text-[15px] font-medium hover:bg-line"><span className="sr-only">{_("Remove filter:")} </span>{x.label}<RemoveIcon size={16} aria-hidden /></Link>)}
      {chips.length > 0 && <Link {...go(toQuery({ view: f.view, sort: f.sort }))} className="link inline-flex min-h-10 items-center px-2 text-[15px]">{t.clear}</Link>}</div>{items.length > 1 && <SortSelect lang={lang} filters={f} />}</div>
    {!items.length ? <section className="wrap pb-20"><div className="rounded-brand bg-pale p-6 md:p-12"><h2 className="t-section max-w-[22ch]">{t.empty}</h2><p className="t-body mt-4 text-muted">{t.emptyHelp}</p></div></section>
      : map ? <MapResults site={site} lang={lang} items={items.flatMap((p) => { const a = areas.find((x) => x.id === p.area_id), lat = Number(p.approx_lat ?? a?.lat), lng = Number(p.approx_lng ?? a?.lng); return lat && lng ? [{ ...p, place: a?.name ?? "", lat, lng, card: <PropertyCard p={p} place={a?.name ?? ""} lang={lang} sizes="(min-width: 1024px) 400px, 100vw" as="h2" /> }] : []; })} />
      : <section className="wrap pb-24 pt-2"><div className={GRID}>{items.slice(0, shown).map((p, i) => <PropertyCard key={p.id} p={p} lang={lang} place={place(p.area_id)} sizes={CARD_SIZES} priority={i < 1} as="h2" />)}</div>{shown < items.length && <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"><Button variant="outline" onClick={() => setSeen({ query, n: shown + 12 })}>{_("Show more homes")}</Button><p className="text-[15px] text-muted">{_("{x} of {n} shown", { x: shown, n: items.length })}</p></div>}</section>}</>;
}

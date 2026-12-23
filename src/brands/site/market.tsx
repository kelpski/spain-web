"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { FilterBar, RemoveIcon, SortSelect } from "@/components/shared/filters";
import { useSay } from "@/components/shared/words";
import { Button } from "@/components/ui/button";
import { dict } from "@/lib/i18n";
import { activeChips, matchHomes, toQuery, type Filters, type Names } from "@/lib/search";
import type { Property } from "@/lib/types";
import { ALL, useChoice } from "./choice";
import { CARD_SIZES, GRID, PropertyCard } from "./property-card";

type Named = { id: string; slug: string; name: string };
const STEP = 6, names = (l: { slug: string; name: string }[]) => Object.fromEntries(l.map((x) => [x.slug, x.name]));
/** Every home for sale with the one filter above them. The rules are the search page's own, so both always show the same homes. */
export function Market({ site, lang, heading, homes, complete, regions, areas, lifestyles, features }: { site: string; lang: string; heading: string; homes: Property[]; complete: boolean; regions: Named[]; areas: (Named & { region: string })[]; lifestyles: { slug: string; name: string }[]; features: { slug: string; name: string }[] }) {
  const { filters, change, replace } = useChoice(), _ = useSay(), t = dict(lang).search, query = toQuery({ ...filters, page: 1 }), shown = filters.page * STEP;
  const list = useRef<HTMLUListElement>(null), next = useRef(0);
  const count = (f: Filters) => matchHomes(homes, f, regions, areas).length, found = matchHomes(homes, filters, regions, areas), n = found.length;
  const all: Names = { regions: names(regions), areas: names(areas), lifestyles: names(lifestyles), features: Object.fromEntries(features.map((x) => [x.slug, _(x.name)])) }, chips = activeChips(filters, all, site, _);
  // After “Show more” the keyboard continues with the first home that was added.
  useEffect(() => { if (next.current) { list.current?.children[next.current]?.querySelector("a")?.focus({ preventScroll: true }); next.current = 0; } }, [shown]);
  return (
    <section id="homes" className="scroll-mt-16 lg:scroll-mt-20" aria-labelledby="homes-title">
      <div className="wrap pb-5 pt-9 md:pb-6 md:pt-12"><h2 id="homes-title" className="t-section">{heading}</h2></div>
      <FilterBar key={query} site={site} lang={lang} filters={filters} total={n} chips={chips} regions={regions} areas={areas} lifestyles={lifestyles} features={features} onChange={replace} counter={complete ? count : () => null} />
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
        <div className="flex flex-wrap items-center gap-2"><p className="mr-2 text-lg font-bold" role="status">{complete || n < homes.length ? t.results(n) : _("Newest homes")}</p>
          {chips.map((x) => <button key={x.key} type="button" onClick={() => replace(x.without)} className="inline-flex min-h-10 items-center gap-1.5 bg-pale pl-3 pr-2 text-[15px] font-medium transition-colors hover:bg-line"><span className="sr-only">{_("Remove filter:")} </span>{x.label}<RemoveIcon size={16} aria-hidden /></button>)}
          {chips.length > 0 && <button type="button" onClick={() => replace({ ...ALL, sort: filters.sort })} className="link min-h-10 px-2 text-[15px]">{t.clear}</button>}</div>
        {n > 1 && <SortSelect lang={lang} filters={filters} onChange={replace} />}
      </div>
      <div className="wrap pb-14 md:pb-20">
        {n === 0 ? <div className="bg-pale p-6 md:p-10"><h3 className="t-sub">{homes.length ? t.empty : _("The first homes are on their way.")}</h3><p className="mt-2 max-w-2xl text-muted">{_("Remove a filter, or tell us what you want: we also ask agencies about homes that aren't listed here.")}</p><Button asChild className="mt-5"><Link href={`/${lang}/contact-us/`}>{_("Tell us what you want")}</Link></Button></div>
          : <ul ref={list} className={GRID}>{found.slice(0, shown).map((p) => <li key={p.id}><PropertyCard p={p} place={areas.find((a) => a.id === p.area_id)?.name ?? ""} lang={lang} sizes={CARD_SIZES} /></li>)}</ul>}
        {n > 0 && (shown < n || !complete) && <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {shown < n && <Button variant="outline" onClick={() => { next.current = shown; change({ page: filters.page + 1 }); }}>{_("Show more homes")}</Button>}
          <p className="text-[15px] text-muted">{_("{x} of {n} shown", { x: Math.min(shown, n), n: complete ? n : `${n}+` })}</p>
          {!complete && shown >= n && <Button asChild variant="outline"><Link href={`/${lang}/properties/${query}`}>{_("See the full list")}</Link></Button>}</div>}
      </div>
    </section>
  );
}

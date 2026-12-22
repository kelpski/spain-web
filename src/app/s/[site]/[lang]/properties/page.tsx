import Link from "next/link";
import { FilterBar, RemoveIcon, SortSelect } from "@/brands/spain/filters";
import { spain } from "@/brands/spain/guard";
import { MapResults } from "@/brands/spain/map-results";
import { CARD_SIZES, GRID, PropertyCard } from "@/brands/spain/property-card";
import { RememberSearch } from "@/brands/spain/back-link";
import { EnquiryForm } from "@/components/shared/enquiry-form";
import { Button } from "@/components/ui/button";
import { meta, type Params } from "@/lib/context";
import { getAreas, getFeatures, getLatest, getLifestyles, getRegions, PAGE_SIZE, searchProperties } from "@/lib/data";
import { activeChips, parseFilters, toQuery, type Names, type Query } from "@/lib/search";

// Every search has its own address, so this page is rendered per request; the data behind it stays cached.
export const dynamic = "force-dynamic", fetchCache = "default-cache";

type P = Params & { searchParams: Promise<Query> };
export async function generateMetadata({ params, searchParams }: P) {
  const c = await spain(params), q = await searchParams, plain = toQuery(parseFilters(q)) === "" && Object.keys(q).filter((k) => !k.startsWith("utm_")).length === 0;
  return meta(c, "/properties/", { title: "Homes for sale in Spain", description: "Apartments, penthouses, villas and country houses for sale in Barcelona, Madrid and Mallorca. Search by place, price and features.", index: plain });
}
export default async function Properties({ params, searchParams }: P) {
  const c = await spain(params), site = c.site.id, f = parseFilters(await searchParams), t = c.t.search;
  const [result, regions, areas, lifestyles, features] = await Promise.all([searchProperties(site, f, f.view === "map" ? "map" : "page"), getRegions(site), getAreas(site), getLifestyles(site), getFeatures()]);
  const names: Names = { regions: Object.fromEntries(regions.map((r) => [r.slug, r.name])), areas: Object.fromEntries(areas.map((a) => [a.slug, a.name])), lifestyles: Object.fromEntries(lifestyles.map((l) => [l.slug, l.name])), features: Object.fromEntries(features.map((x) => [x.slug, x.name])) };
  const chips = activeChips(f, names), place = (id: string | null) => areas.find((a) => a.id === id)?.name ?? "", base = `${c.base}/properties/`, pages = Math.ceil(result.total / PAGE_SIZE);
  const live = regions.filter((r) => r.status === "published");
  const suggestions = result.total === 0 ? (await Promise.all(chips.map(async (x) => ({ ...x, n: (await searchProperties(site, x.without, "count")).total })))).filter((x) => x.n > 0).sort((a, b) => b.n - a.n) : [];
  // First homes in the area they asked for, then the newest ones, never the same home twice.
  const similar = result.total ? [] : [...await getLatest(site, { area_id: areas.find((a) => f.area.includes(a.slug))?.id }, 3), ...await getLatest(site, {}, 6)].filter((p, i, all) => all.findIndex((x) => x.id === p.id) === i).slice(0, 3);
  return (
    <>
      <RememberSearch />
      <div className={`wrap ${f.view === "map" ? "py-4" : "pb-6 pt-8 md:pb-8 md:pt-12"}`}><h1 className={f.view === "map" ? "t-sub" : "t-page"}>{f.region && names.regions[f.region] ? `Homes for sale in ${names.regions[f.region]}` : "Homes for sale in Spain"}</h1></div>
      <FilterBar key={toQuery(f)} lang={c.lang} filters={f} total={result.total} chips={chips} features={features} lifestyles={lifestyles} regions={live} areas={areas.map((a) => ({ slug: a.slug, name: a.name, region: regions.find((r) => r.id === a.region_id)?.slug ?? "" }))} />
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
        <div className="flex flex-wrap items-center gap-2"><p className="mr-2 text-lg font-bold" role="status">{t.results(result.total)}</p>
          {chips.map((x) => <Link key={x.key} href={base + toQuery(x.without)} scroll={false} className="inline-flex min-h-10 items-center gap-1.5 rounded-brand bg-pale pl-3 pr-2 text-[15px] font-medium transition-colors hover:bg-line"><span className="sr-only">Remove filter: </span>{x.label}<RemoveIcon size={16} aria-hidden /></Link>)}
          {chips.length > 0 && <Link href={base + toQuery({ view: f.view, sort: f.sort })} scroll={false} className="link inline-flex min-h-10 items-center px-2 text-[15px]">{t.clear}</Link>}</div>
        {result.total > 1 && <SortSelect lang={c.lang} filters={f} />}
      </div>
      {result.total === 0 ? (
        <>
          <section className="wrap pb-16"><div className="rounded-brand bg-pale p-6 md:p-12"><h2 className="t-section max-w-[22ch]">{t.empty}</h2>
            {suggestions.length ? <><p className="t-body mt-4 text-muted">{t.emptyHelp}</p><ul className="mt-5 flex flex-wrap gap-2">{suggestions.map((x) => <li key={x.key}><Button asChild variant="light" className="border border-primary/30"><Link href={base + toQuery(x.without)}>Remove “{x.label}” ({t.results(x.n)})</Link></Button></li>)}</ul></> : <p className="t-body mt-4 max-w-2xl text-muted">{t.emptyNone}</p>}
            {chips.length > 0 && <Link href={base} className="link mt-6 inline-flex min-h-11 items-center">{t.clear}</Link>}</div></section>
          {similar.length > 0 && <section className="wrap pb-20"><h2 className="t-section">{t.similar}</h2><div className={`mt-8 ${GRID}`}>{similar.map((p) => <PropertyCard key={p.id} p={p} lang={c.lang} place={place(p.area_id)} sizes={CARD_SIZES} />)}</div></section>}
          <section className="bg-sand"><div className="wrap section grid gap-8 lg:grid-cols-12"><div className="lg:col-span-5"><h2 className="t-section">{t.tell}</h2><p className="t-body mt-4 text-muted">We&apos;ll ask our local agencies, including about homes that aren&apos;t listed here yet.</p></div><div className="rounded-brand bg-white p-5 md:p-8 lg:col-span-7"><EnquiryForm type="requirements" lang={c.lang} cta="Send my requirements" areas={areas} region={f.region} privacyHref={c.privacyHref} defaults={{ area: f.area[0] ?? "", property_type: f.type[0] ?? "" }} /></div></div></section>
        </>
      ) : f.view === "map" ? (
        <MapResults lang={c.lang} items={result.items.flatMap((p) => { const a = areas.find((x) => x.id === p.area_id), lat = Number(p.approx_lat ?? a?.lat), lng = Number(p.approx_lng ?? a?.lng); return lat && lng ? [{ ...p, place: a?.name ?? "", lat, lng }] : []; })} />
      ) : (
        <section className="wrap pb-24 pt-2">
          <div className={GRID}>{result.items.map((p, i) => <PropertyCard key={p.id} p={p} lang={c.lang} place={place(p.area_id)} sizes={CARD_SIZES} priority={i < 1} as="h2" />)}</div>
          {pages > 1 && <nav aria-label="Pages" className="mt-16 flex flex-wrap items-center justify-center gap-2">
            {f.page > 1 && <Button asChild variant="outline" size="sm"><Link href={base + toQuery({ ...f, page: f.page - 1 })} rel="prev">Previous</Link></Button>}
            {Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - f.page) < 2).map((n) => <Link key={n} href={base + toQuery({ ...f, page: n })} aria-label={`Page ${n}`} aria-current={n === f.page ? "page" : undefined} className="grid size-11 place-items-center rounded-brand font-semibold hover:bg-pale aria-[current]:bg-primary aria-[current]:text-white">{n}</Link>)}
            {f.page < pages && <Button asChild variant="outline" size="sm"><Link href={base + toQuery({ ...f, page: f.page + 1 })} rel="next">Next</Link></Button>}
          </nav>}
        </section>
      )}
    </>
  );
}

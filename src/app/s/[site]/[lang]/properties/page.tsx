import Link from "next/link";
import { FilterBar, RemoveIcon, SortSelect } from "@/components/shared/filters";
import { anySite, brand } from "@/brands";
import { MapResults } from "@/components/shared/map-results";
import { RememberSearch } from "@/components/shared/back-link";
import { EnquiryForm } from "@/components/shared/enquiry-form";
import { Button } from "@/components/ui/button";
import { meta, type Params } from "@/lib/context";
import { getAreas, getFeatures, getLatest, getLifestyles, getRegions, getUsedFeatures, PAGE_SIZE, searchProperties } from "@/lib/data";
import { activeChips, parseFilters, toQuery, type Names, type Query } from "@/lib/search";

// Every search has its own address, so this page is rendered per request; the data behind it stays cached.
export const dynamic = "force-dynamic", fetchCache = "default-cache";

type P = Params & { searchParams: Promise<Query> };
export async function generateMetadata({ params, searchParams }: P) {
  const c = await anySite(params), q = await searchParams, plain = toQuery(parseFilters(q, c.site.id)) === "" && Object.keys(q).filter((k) => !k.startsWith("utm_")).length === 0;
  return meta(c, "/properties/", { title: c._(`Homes for sale in ${brand(c.site.id).country}`), description: c._(brand(c.site.id).searchText), index: plain });
}
export default async function Properties({ params, searchParams }: P) {
  const c = await anySite(params), site = c.site.id, B = brand(site), f = parseFilters(await searchParams, site), t = c.t.search, { _ } = c, more = site === "italy";
  const [result, regions, areas, lifestyles, features] = await Promise.all([searchProperties(site, f, f.view === "map" ? "map" : more ? "more" : "page"), getRegions(site), getAreas(site), getLifestyles(site), more ? getUsedFeatures(site) : getFeatures(site)]);
  const names: Names = { regions: Object.fromEntries(regions.map((r) => [r.slug, r.name])), areas: Object.fromEntries(areas.map((a) => [a.slug, a.name])), lifestyles: Object.fromEntries(lifestyles.map((l) => [l.slug, l.name])), features: Object.fromEntries(features.map((x) => [x.slug, _(x.name)])) };
  const chips = activeChips(f, names, site, _), place = (id: string | null) => areas.find((a) => a.id === id)?.name ?? "", base = `${c.base}/properties/`, pages = Math.ceil(result.total / PAGE_SIZE);
  const live = regions.filter((r) => r.status === "published");
  const suggestions = result.total === 0 ? (await Promise.all(chips.map(async (x) => ({ ...x, n: (await searchProperties(site, x.without, "count")).total })))).filter((x) => x.n > 0).sort((a, b) => b.n - a.n) : [];
  // First homes in the area they asked for, then the newest ones, never the same home twice.
  const similar = result.total ? [] : [...await getLatest(site, { area_id: areas.find((a) => f.area.includes(a.slug))?.id }, 3), ...await getLatest(site, {}, 6)].filter((p, i, all) => all.findIndex((x) => x.id === p.id) === i).slice(0, 3);
  return (
    <>
      <RememberSearch />
      <div className={`wrap ${f.view === "map" ? "py-4" : "pb-6 pt-8 md:pb-8 md:pt-12"}`}><h1 className={f.view === "map" ? "t-sub" : "t-page"}>{f.region && names.regions[f.region] ? (more ? _("Homes for sale: {place}", { place: names.regions[f.region] }) : `Homes for sale in ${names.regions[f.region]}`) : _(`Homes for sale in ${B.country}`)}</h1></div>
      <FilterBar site={site} key={toQuery(f)} lang={c.lang} filters={f} total={result.total} chips={chips} features={features} lifestyles={lifestyles} regions={live} areas={areas.map((a) => ({ slug: a.slug, name: a.name, region: regions.find((r) => r.id === a.region_id)?.slug ?? "" }))} />
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
        <div className="flex flex-wrap items-center gap-2"><p className="mr-2 text-lg font-bold" role="status">{t.results(result.total)}</p>
          {chips.map((x) => <Link key={x.key} href={base + toQuery(x.without)} scroll={false} className="inline-flex min-h-10 items-center gap-1.5 rounded-brand bg-pale pl-3 pr-2 text-[15px] font-medium transition-colors hover:bg-line"><span className="sr-only">{_("Remove filter:")} </span>{x.label}<RemoveIcon size={16} aria-hidden /></Link>)}
          {chips.length > 0 && <Link href={base + toQuery({ view: f.view, sort: f.sort })} scroll={false} className="link inline-flex min-h-10 items-center px-2 text-[15px]">{t.clear}</Link>}</div>
        {result.total > 1 && <SortSelect lang={c.lang} filters={f} />}
      </div>
      {result.total === 0 ? (
        <>
          <section className="wrap pb-16"><div className="rounded-brand bg-pale p-6 md:p-12"><h2 className="t-section max-w-[22ch]">{t.empty}</h2>
            {suggestions.length ? <><p className="t-body mt-4 text-muted">{t.emptyHelp}</p><ul className="mt-5 flex flex-wrap gap-2">{suggestions.map((x) => <li key={x.key}><Button asChild variant="light" className="border border-primary/30"><Link href={base + toQuery(x.without)}>{_("Remove “{x}”", { x: x.label })} ({t.results(x.n)})</Link></Button></li>)}</ul></> : <p className="t-body mt-4 max-w-2xl text-muted">{t.emptyNone}</p>}
            {chips.length > 0 && <Link href={base} className="link mt-6 inline-flex min-h-11 items-center">{t.clear}</Link>}</div></section>
          {similar.length > 0 && <section className="wrap pb-20"><h2 className="t-section">{t.similar}</h2><div className={`mt-8 ${B.GRID}`}>{similar.map((p) => <B.PropertyCard key={p.id} p={p} lang={c.lang} place={place(p.area_id)} sizes={B.CARD_SIZES} />)}</div></section>}
          <section className="bg-sand"><div className="wrap section grid gap-8 lg:grid-cols-12"><div className="lg:col-span-5"><h2 className="t-section">{t.tell}</h2><p className="t-body mt-4 text-muted">{_(B.tellText)}</p></div><div className="rounded-brand bg-white p-5 md:p-8 lg:col-span-7"><EnquiryForm site={site} type="requirements" lang={c.lang} cta={_(B.send)} areas={areas} region={f.region} privacyHref={c.privacyHref} defaults={{ area: f.area[0] ?? "", property_type: f.type[0] ?? "" }} /></div></div></section>
        </>
      ) : f.view === "map" ? (
        <MapResults site={site} lang={c.lang} items={result.items.flatMap((p) => { const a = areas.find((x) => x.id === p.area_id), lat = Number(p.approx_lat ?? a?.lat), lng = Number(p.approx_lng ?? a?.lng); return lat && lng ? [{ ...p, place: a?.name ?? "", lat, lng, card: <B.PropertyCard p={p} place={a?.name ?? ""} lang={c.lang} sizes="(min-width: 1024px) 400px, 100vw" as="h2" /> }] : []; })} />
      ) : (
        <section className="wrap pb-24 pt-2">
          <div className={B.GRID}>{result.items.map((p, i) => <B.PropertyCard key={p.id} p={p} lang={c.lang} place={place(p.area_id)} sizes={B.CARD_SIZES} priority={i < 1} as="h2" />)}</div>
          {more && pages > f.page && <div className="mt-12 flex flex-wrap items-center justify-center gap-x-6 gap-y-2"><Button asChild variant="outline"><Link href={base + toQuery({ ...f, page: f.page + 1 })} scroll={false} rel="next">{_("Show more homes")}</Link></Button><p className="text-[15px] text-muted">{_("{x} of {n} shown", { x: result.items.length, n: result.total })}</p></div>}
          {!more && pages > 1 && <nav aria-label="Pages" className="mt-16 flex flex-wrap items-center justify-center gap-2">
            {f.page > 1 && <Button asChild variant="outline" size="sm"><Link href={base + toQuery({ ...f, page: f.page - 1 })} rel="prev">Previous</Link></Button>}
            {Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - f.page) < 2).map((n) => <Link key={n} href={base + toQuery({ ...f, page: n })} aria-label={`Page ${n}`} aria-current={n === f.page ? "page" : undefined} className="grid size-11 place-items-center rounded-brand font-semibold hover:bg-pale aria-[current]:bg-primary aria-[current]:text-white">{n}</Link>)}
            {f.page < pages && <Button asChild variant="outline" size="sm"><Link href={base + toQuery({ ...f, page: f.page + 1 })} rel="next">Next</Link></Button>}
          </nav>}
        </section>
      )}
    </>
  );
}

import Link from "next/link";
import { Breadcrumbs } from "@/components/shared/bits";
import { withDefaults } from "@/lib/content-schema";
import { context, meta, type Params } from "@/lib/context";
import { getAreaCounts, getPage, getPublicAreas, getRegions } from "@/lib/data";
import { areaShapes } from "@/lib/geo/shapes";
import { COMPARE } from "@/lib/content-schema";
import { getMapData } from "../map-data";
import { Compare, type Compared } from "../compare";
import { PlaceMap } from "../place-map";
import { AreaList } from "../sections";

const ctx = async (params: Params["params"]) => { const { site, lang } = await params; return context(site, lang); };
export async function generateMetadata({ params }: Params) {
  const c = await ctx(params), page = await getPage(c.site.id, "areas");
  return meta(c, "/areas/", { title: c._(`Where to buy a home in ${c.site.country}`), description: c._(`See on the map where in ${c.site.country} we have homes, and read what living in each place is like.`), seo: page?.seo });
}
export default async function Areas({ params }: Params) {
  const c = await ctx(params), site = c.site.id, { _ } = c, [page, areas, regions, map, counts] = await Promise.all([getPage(site, "areas"), getPublicAreas(site), getRegions(site), getMapData(site), getAreaCounts(site)]), content = c.words(withDefaults("areas", page?.content, site)), m = content.main;
  // Only places with something written about them can be compared.
  const compared: Compared[] = areas.map((a) => ({ slug: a.slug, name: a.name, hero: a.hero, count: a.count, href: `${c.base}/${regions.find((r) => r.id === a.region_id)?.slug}/${a.slug}/`, lines: Object.fromEntries(COMPARE.map(([k]) => [k, String(a.content[`compare_${k}`] ?? "")])) })).filter((a) => Object.values(a.lines).filter(Boolean).length > 1);
  const groups = await Promise.all(regions.filter((r) => r.status === "published").map(async (r) => { const list = areas.filter((a) => a.region_id === r.id); return { r, list, shapes: (await areaShapes(site, r.istat_code, list.map((a) => ({ id: a.id, codes: a.municipality_codes ?? [] })))).areas }; }));
  return (
    <>
      <div className="bg-pale"><div className="wrap grid gap-x-16 pb-10 pt-6 md:pt-8 lg:grid-cols-12 lg:pb-16">
        <div className="lg:col-span-6"><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: _("Locations"), href: `${c.base}/areas/` }]} />
          <h1 className="t-page mt-8 md:mt-14">{m.headline}</h1><p className="t-body mt-5 max-w-lg text-muted">{m.intro}</p>
          {groups.length > 1 && <ul className="mt-8 flex flex-wrap gap-x-7">{groups.map(({ r }) => <li key={r.id}><a className="link inline-flex min-h-11 items-center" href={`#${r.slug}`}>{r.name}</a></li>)}</ul>}</div>
        <PlaceMap data={map} lang={c.lang} className="mx-auto mt-8 w-full max-w-[26rem] lg:col-span-6 lg:mt-0" /></div></div>
      {compared.length > 1 && <section className="section bg-pale" aria-labelledby="compare-title"><div className="wrap"><h2 id="compare-title" className="t-section">{content.compare.heading}</h2><p className="t-body mt-3 max-w-2xl text-muted">{content.compare.text}</p><div className="mt-8"><Compare areas={compared} /></div></div></section>}
      {groups.length ? groups.map(({ r, list, shapes }) => <section key={r.id} id={r.slug} className="section wrap scroll-mt-20"><div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2"><h2 className="t-section">{r.name}</h2><Link href={`${c.base}/${r.slug}/`} className="link inline-flex min-h-11 items-center">{_("What living there is like: {place}", { place: r.name })}</Link></div>
        {r.content.lead && <p className="t-body mt-3 max-w-2xl text-muted">{r.content.lead}</p>}
        {list.length > 0 ? <div className="mt-8"><AreaList areas={list} lang={c.lang} region={() => r.slug} outlines={shapes} /></div> : counts[r.id] > 0 && <Link className="link mt-4 inline-flex min-h-11 items-center" href={`${c.base}/properties/?region=${r.slug}`}>{c.t.areas.homes(counts[r.id])}</Link>}</section>)
        : <div className="section wrap"><p className="t-body text-muted">{_("Guides to each place are being written.")}</p></div>}
    </>
  );
}

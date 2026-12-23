import Link from "next/link";
import { Breadcrumbs, Credit, Prose } from "@/components/shared/bits";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { withDefaults } from "@/lib/content-schema";
import { meta, type Ctx } from "@/lib/context";
import { getAreaCounts, getAreas, getFaqs, getFeatured, getGuideCategories, getGuides, getLatest, getPage, getPublicAreas } from "@/lib/data";
import { areaShapes } from "@/lib/geo/shapes";
import type { Region } from "@/lib/types";
import { getMapData } from "../map-data";
import { PlaceMap } from "../place-map";
import { CARD_SIZES, GRID, PropertyCard } from "../property-card";
import { AreaList, ContactPerson, EnquirySection, Faqs, GuideCards } from "../sections";

export const regionMeta = (c: Ctx, r: Region) => meta(c, `/${r.slug}/`, { title: c._("Homes for sale: {place}", { place: r.name }), description: r.content.lead, seo: r.seo, image: r.hero });
export async function RegionPage({ c, r }: { c: Ctx; r: Region }) {
  const site = c.site.id, { _ } = c;
  const [featured, latest, areas, all, counts, guides, cats, faqs, home, map] = await Promise.all([getFeatured(site, 6, r.id), getLatest(site, { region_id: r.id }), getPublicAreas(site), getAreas(site), getAreaCounts(site), getGuides(site), getGuideCategories(site), getFaqs(site, r.slug), getPage(site, "home"), getMapData(site)]);
  const homes = [...featured, ...latest.filter((p) => !featured.some((x) => x.id === p.id))].slice(0, 6), mine = areas.filter((a) => a.region_id === r.id), n = counts[r.id] ?? 0, words = c.words(withDefaults("home", home?.content, site)), enquiry = words.enquiry;
  const shapes = (await areaShapes(site, r.istat_code, mine.map((a) => ({ id: a.id, codes: a.municipality_codes ?? [] })))).areas, drawn = map.regions.some((x) => x.id === r.id), relevant = guides.filter((g) => g.region_id === r.id || (n && !g.region_id)).slice(0, 3);
  return (
    <>
      <section className="bg-pale"><div className="mx-auto max-w-[90rem] lg:grid lg:min-h-[40rem] lg:grid-cols-12">
        <div className="flex flex-col px-5 pb-8 pt-6 md:px-10 md:pt-8 lg:col-span-6 min-[75rem]:pl-16"><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: r.name, href: `${c.base}/${r.slug}/` }]} />
          <h1 className="t-page mt-8 max-w-[12ch]">{r.content.headline || r.name}</h1>{r.content.lead && <p className="t-body mt-5 max-w-lg text-muted">{r.content.lead}</p>}
          {n > 0 && <div className="mt-7"><Button asChild><Link href={`${c.base}/properties/?region=${r.slug}`}>{c.t.areas.homes(n)}</Link></Button></div>}
          {drawn && <PlaceMap data={map} lang={c.lang} open={r.slug} className="mx-auto mt-8 w-full max-w-[24rem] lg:mt-auto" />}</div>
        <div className="relative h-80 overflow-hidden bg-primary md:h-[28rem] lg:col-span-6 lg:h-auto"><Photo img={r.hero} priority sizes="(min-width: 1024px) 50vw, 100vw" /><Credit text={r.hero?.credit} /></div>
      </div></section>
      {(r.content.introduction || r.content.facts?.length > 0) && <section className="section"><div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-7"><h2 className="t-section">{_("Living here: {place}", { place: r.name })}</h2><Prose html={r.content.introduction ?? ""} className="mt-6" /></div>
        {r.content.facts?.length > 0 && <dl className="h-fit divide-y divide-line border-y border-line lg:col-span-5">{r.content.facts.map((f: { title: string; text: string }) => <div key={f.title} className="py-4"><dt className="text-[15px] text-muted">{f.title}</dt><dd className="mt-0.5 font-semibold">{f.text}</dd></div>)}</dl>}</div></section>}
      {homes.length > 0 && <section className="section border-t border-line"><div className="wrap"><h2 className="t-section">{_("Homes: {place}", { place: r.name })}</h2><div className={`mt-8 md:mt-12 ${GRID}`}>{homes.map((p) => <PropertyCard key={p.id} p={p} lang={c.lang} place={all.find((a) => a.id === p.area_id)?.name ?? ""} sizes={CARD_SIZES} />)}</div>
        {n > homes.length && <div className="mt-12"><Button asChild variant="outline"><Link href={`${c.base}/properties/?region=${r.slug}`}>{_.n("See {n} home|See all {n} homes", n)}</Link></Button></div>}</div></section>}
      {mine.length > 0 && <section className="section border-t border-line"><div className="wrap"><h2 className="t-section">{_("Areas of {place}", { place: r.name })}</h2><div className="mt-8 md:mt-10"><AreaList areas={mine} lang={c.lang} region={() => r.slug} outlines={shapes} /></div></div></section>}
      {relevant.length > 0 && <section className="section"><div className="wrap"><h2 className="t-section">{_("Before you buy")}</h2><div className="mt-8"><GuideCards guides={relevant} categories={cats} lang={c.lang} /></div></div></section>}
      <Faqs items={faqs} lang={c.lang} />
      <EnquirySection site={site} content={n ? enquiry : { ...enquiry, heading: _("Looking here? {place}", { place: r.name }), text: _("We don't have homes here yet. Tell us what you want and we'll write to you when we do."), image: r.hero ?? enquiry.image }} lang={c.lang} areas={mine} privacyHref={c.privacyHref} region={r.slug} />
      <ContactPerson settings={c.site.settings} heading={words.contact.heading} lang={c.lang} />
    </>
  );
}

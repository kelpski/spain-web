import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, Credit, Prose } from "@/components/shared/bits";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { withDefaults } from "@/lib/content-schema";
import { context, meta, type Params } from "@/lib/context";
import { getAreas, getGuideCategories, getGuides, getLatest, getPage, getPublicAreas, getRegions, isPreview } from "@/lib/data";
import { clip, plainText } from "@/lib/format";
import { areaShapes } from "@/lib/geo/shapes";
import type { Img } from "@/lib/types";
import { getMapData } from "../map-data";
import { PlaceMap } from "../place-map";
import { CARD_SIZES, GRID, PropertyCard } from "../property-card";
import { AreaList, EnquirySection, GuideCards } from "../sections";

type P = Params<{ slug: string; area: string }>;
async function load(params: P["params"]) {
  const { site, lang, slug, area } = await params, c = await context(site, lang), [regions, areas, preview] = await Promise.all([getRegions(site), getPublicAreas(site), isPreview()]), r = regions.find((x) => x.slug === slug);
  const a = areas.find((x) => x.slug === area && x.region_id === r?.id) ?? (preview ? (await getAreas(site)).filter((x) => x.slug === area && x.region_id === r?.id).map((x) => ({ ...x, count: 0 }))[0] : undefined);
  if (!r || !a) notFound();
  return { c, r, a, areas };
}
export async function generateMetadata({ params }: P) {
  const { c, r, a } = await load(params);
  return meta(c, `/${r.slug}/${a.slug}/`, { title: c._("Homes for sale: {place}", { place: `${a.name}, ${r.name}` }), description: a.summary || clip(plainText(a.content.introduction ?? ""), 155), seo: a.seo, image: a.hero });
}
const PARTS = [["lifestyle", "Daily life"], ["characteristics", "What homes are like"], ["amenities", "Shops, schools and services"], ["nearby", "Nearby places"], ["transport", "Getting around"]] as const;
export default async function AreaPage({ params }: P) {
  const { c, r, a, areas } = await load(params), site = c.site.id, { _ } = c;
  const [homes, guides, cats, home, map] = await Promise.all([getLatest(site, { area_id: a.id }), getGuides(site), getGuideCategories(site), getPage(site, "home"), getMapData(site)]);
  const near = (x: { lat: number | null; lng: number | null }) => Math.hypot(Number(x.lat) - Number(a.lat), (Number(x.lng) - Number(a.lng)) * 0.73), related = areas.filter((x) => x.region_id === r.id && x.id !== a.id).sort((x, y) => near(x) - near(y)).slice(0, 4);
  const shapes = (await areaShapes(site, r.istat_code, related.map((x) => ({ id: x.id, codes: x.municipality_codes ?? [] })))).areas, mine = guides.filter((g) => g.area_ids.includes(a.id)).slice(0, 3), gallery = ((a.content.gallery ?? []) as { image: Img | null }[]).filter((g) => g.image), drawn = map.regions.some((x) => x.id === r.id && x.areas.some((y) => y.id === a.id));
  return (
    <>
      <div className="relative h-72 overflow-hidden bg-primary md:h-[30rem]"><Photo img={a.hero} priority sizes="100vw" /><Credit text={a.hero?.credit} /></div>
      <div className="wrap grid gap-x-16 lg:grid-cols-12">
        <div className="pt-6 md:pt-8 lg:col-span-7"><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: r.name, href: `${c.base}/${r.slug}/` }, { name: a.name, href: `${c.base}/${r.slug}/${a.slug}/` }]} />
          <h1 className="t-page mt-7">{a.name}</h1>{a.summary && <p className="t-sub mt-4 max-w-2xl font-medium! text-muted">{a.summary}</p>}
          {a.count > 0 && <div className="mt-7"><Button asChild><Link href={`${c.base}/properties/?area=${a.slug}`}>{c.t.areas.homes(a.count)}</Link></Button></div>}
          {a.content.introduction && <Prose html={a.content.introduction} className="mt-10 md:mt-12" />}</div>
        {drawn && <aside className="relative pt-8 lg:col-span-5" aria-label={_("On the map: {place}", { place: a.name })}><PlaceMap data={map} lang={c.lang} open={r.slug} area={a.slug} className="mx-auto w-full max-w-[21rem] bg-white lg:sticky lg:top-24 lg:max-w-none" /></aside>}
      </div>
      {PARTS.some(([k]) => a.content[k]) && <div className="wrap section">{PARTS.filter(([k]) => a.content[k]).map(([k, h]) => <section key={k} className="grid gap-x-16 gap-y-3 border-t border-line py-9 md:py-12 lg:grid-cols-12"><h2 className="t-sub lg:col-span-4">{_(h)}</h2><Prose html={a.content[k]} className="lg:col-span-8" /></section>)}</div>}
      {homes.length > 0 && <section className="section border-t border-line"><div className="wrap"><h2 className="t-section">{_("Homes: {place}", { place: a.name })}</h2><div className={`mt-8 md:mt-12 ${GRID}`}>{homes.map((p) => <PropertyCard key={p.id} p={p} lang={c.lang} place={a.name} sizes={CARD_SIZES} />)}</div></div></section>}
      {a.content.questions && <section className="on-dark bg-primary text-white"><div className="wrap section grid gap-x-16 gap-y-6 lg:grid-cols-12"><h2 className="t-section lg:col-span-5">{_("Ask this before you buy here")}</h2><Prose html={a.content.questions} className="it-questions lg:col-span-7" /></div></section>}
      {gallery.length > 0 && <ul className={`wrap grid gap-3 pt-[clamp(3.5rem,8.5vw,7.5rem)] ${gallery.length > 1 ? "sm:grid-cols-2" : ""} ${gallery.length > 2 ? "lg:grid-cols-3" : ""}`}>{gallery.map((g, i) => <li key={i} className={`relative overflow-hidden ${gallery.length > 1 ? "aspect-[3/2]" : "aspect-[3/2] md:aspect-[21/9]"}`}><Photo img={g.image} sizes={gallery.length > 1 ? "(min-width: 640px) 50vw, 100vw" : "100vw"} /><Credit text={g.image?.credit} /></li>)}</ul>}
      {mine.length > 0 && <section className="section wrap"><h2 className="t-section">{_("Read before you travel")}</h2><div className="mt-8"><GuideCards guides={mine} categories={cats} lang={c.lang} /></div></section>}
      {related.length > 0 && <section className="section"><div className="wrap"><h2 className="t-section">{_("Close by")}</h2><div className="mt-8"><AreaList areas={related} lang={c.lang} region={() => r.slug} outlines={shapes} /></div></div></section>}
      <EnquirySection site={site} content={c.words(withDefaults("home", home?.content, site)).enquiry} lang={c.lang} areas={areas} privacyHref={c.privacyHref} region={r.slug} />
    </>
  );
}

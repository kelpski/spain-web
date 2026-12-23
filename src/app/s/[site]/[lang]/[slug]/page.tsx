import { notFound } from "next/navigation";
import { AreaGrid } from "@/brands/spain/area-grid";
import { anySite } from "@/brands";
import { Island } from "@/brands/spain/island";
import { CARD_SIZES, GRID, PropertyCard } from "@/brands/spain/property-card";
import { SearchBar } from "@/brands/spain/search-bar";
import { ContactPerson, EnquirySection, Faqs, GuideCards, LifestyleRow } from "@/brands/spain/sections";
import { Breadcrumbs, Credit, Prose } from "@/components/shared/bits";
import { Photo } from "@/components/shared/photo";
import { LEGAL, withDefaults } from "@/lib/content-schema";
import { meta, type Ctx, type Params } from "@/lib/context";
import { getAreaCounts, getAreas, getFaqs, getFeatured, getFinderHomes, getGuideCategories, getGuides, getLatest, getLifestyles, getPage, getPublicAreas, getRegions } from "@/lib/data";
import { clip, date, plainText } from "@/lib/format";
import type { Page, Region } from "@/lib/types";

type P = Params<{ slug: string }>;
async function load(params: P["params"]) {
  const { slug } = await params, c = await anySite(params);
  if (LEGAL.includes(slug)) { const page = await getPage(c.site.id, slug); if (!page) notFound(); return { c, page }; }
  const region = (await getRegions(c.site.id)).find((r) => r.slug === slug);
  if (!region) notFound();
  return { c, region };
}
export async function generateMetadata({ params }: P) {
  const { c, page, region } = await load(params);
  if (page) return meta(c, `/${page.slug}/`, { title: c._(page.title), description: clip(plainText(page.content.main?.body ?? ""), 155), seo: page.seo });
  if (c.site.id === "italy") return (await import("@/brands/italy/pages/region")).regionMeta(c, region!);
  return meta(c, `/${region!.slug}/`, { title: `Property for sale in ${region!.name}`, description: region!.content.lead, seo: region!.seo, image: region!.hero });
}
export default async function OneSegment({ params }: P) {
  const { c, page, region } = await load(params);
  if (page) return <Legal c={c} page={page} />;
  if (c.site.id === "italy") { const { RegionPage: Italian } = await import("@/brands/italy/pages/region"); return <Italian c={c} r={region!} />; }
  return <RegionPage c={c} r={region!} />;
}
function Legal({ c, page }: { c: Ctx; page: Page }) {
  return <div className="wrap pb-24 pt-6 md:pt-8"><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: c._(page.title), href: `${c.base}/${page.slug}/` }]} /><h1 className="t-page mt-8">{c._(page.title)}</h1><p className="mt-3 text-muted">{c.t.guides.updated} {date(page.updated_at, undefined, c.lang)}</p><Prose html={page.content.main?.body ?? ""} className="mt-10" /></div>;
}
async function RegionPage({ c, r }: { c: Ctx; r: Region }) {
  const site = c.site.id;
  const [featured, latest, areas, all, counts, lifestyles, guides, cats, faqs, home, stock] = await Promise.all([getFeatured(site, 6, r.id), getLatest(site, { region_id: r.id }), getPublicAreas(site), getAreas(site), getAreaCounts(site), getLifestyles(site), getGuides(site), getGuideCategories(site), getFaqs(site, r.slug), getPage(site, "home"), getFinderHomes(site)]);
  const homes = [...featured, ...latest.filter((p) => !featured.some((x) => x.id === p.id))].slice(0, 6), here = new Set(stock.filter((p) => p.region_id === r.id).flatMap((p) => p.lifestyle_slugs)), fitting = lifestyles.filter((l) => here.has(l.slug)), mine = areas.filter((a) => a.region_id === r.id), enquiry = withDefaults("home", home?.content).enquiry;
  const relevant = guides.filter((g) => g.region_id === r.id || (counts[r.id] && !g.region_id)).slice(0, 3);
  return (
    <>
      <section className="relative">
        <div className="relative flex h-[26rem] items-end overflow-hidden bg-primary md:h-[66svh] md:min-h-[30rem]"><Photo img={r.hero} priority sizes="100vw" /><Credit top text={r.hero?.credit} />
          <div className="wrap relative"><div className="-ml-5 mr-4 max-w-2xl bg-white px-5 pb-6 pt-6 md:-ml-10 md:pl-10 md:pr-10 md:pt-8 min-[75rem]:-ml-16 min-[75rem]:pl-16 relative before:absolute before:inset-y-0 before:right-full before:w-screen before:bg-white"><h1 className="t-page max-w-[16ch]">{r.content.headline || r.name}</h1><p className="t-body mt-3 max-w-xl text-muted">{r.content.lead}</p></div></div></div>
        {counts[r.id] > 0 && <div><SearchBar lang={c.lang} homes={stock.filter((p) => p.region_id === r.id).map((p) => ({ region: r.slug, area_id: p.area_id, price: p.price, type: p.type }))} areas={mine.map((a) => ({ id: a.id, slug: a.slug, name: a.name, region: r.slug }))} places={[{ slug: r.slug, name: r.name }]} /></div>}
      </section>
      <div className="wrap pt-6"><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: r.name, href: `${c.base}/${r.slug}/` }]} /></div>
      {r.content.introduction && (
        <section className="section"><div className="wrap grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6"><h2 className="t-section">Living in {r.name}</h2><Prose html={r.content.introduction} className="mt-6" /></div>
          <div className="lg:col-span-6">{r.slug === "mallorca" && mine.length > 0 && <Island className="w-full" places={mine.filter((a) => a.lat).map((a) => ({ name: a.name, href: `${c.base}/${r.slug}/${a.slug}/`, lat: Number(a.lat), lng: Number(a.lng) }))} />}
            {r.content.facts?.length > 0 && <dl className="mt-8 divide-y divide-line border-y border-line">{r.content.facts.map((f: { title: string; text: string }) => <div key={f.title} className="grid grid-cols-[9rem_1fr] gap-4 py-3"><dt className="text-muted">{f.title}</dt><dd className="font-semibold">{f.text}</dd></div>)}</dl>}</div>
        </div></section>)}
      {homes.length > 0 && <section className="section pt-0"><div className="wrap"><h2 className="t-section">Homes in {r.name}</h2><div className={`mt-8 md:mt-12 ${GRID}`}>{homes.map((p) => <PropertyCard key={p.id} p={p} lang={c.lang} place={all.find((a) => a.id === p.area_id)?.name ?? ""} sizes={CARD_SIZES} />)}</div></div></section>}
      {mine.length > 0 && <section className="section bg-pale"><div className="wrap"><h2 className="t-section">Areas of {r.name}</h2><div className="mt-8 md:mt-12"><AreaGrid areas={mine} lang={c.lang} region={() => r.slug} /></div></div></section>}
      {fitting.length > 2 && <div className="pt-[clamp(3.5rem,8.5vw,7.5rem)]"><LifestyleRow items={fitting} lang={c.lang} heading="Find a home that fits your lifestyle" region={r.slug} /></div>}
      {relevant.length > 0 && <section className="section border-t border-line"><div className="wrap"><h2 className="t-section">Before you buy</h2><div className="mt-8 md:mt-12"><GuideCards guides={relevant} categories={cats} lang={c.lang} /></div></div></section>}
      <Faqs items={faqs} />
      <EnquirySection content={counts[r.id] ? enquiry : { ...enquiry, heading: `Looking in ${r.name}?`, text: `We don't have homes in ${r.name} on the site yet. Tell us what you want and we'll write to you when we do.`, image: r.hero ?? enquiry.image }} lang={c.lang} areas={mine} privacyHref={c.privacyHref} region={r.slug} />
      <ContactPerson settings={c.site.settings} heading="Talk to a person" lang={c.lang} />
    </>
  );
}

export const generateStaticParams = () => [];

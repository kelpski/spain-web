import Link from "next/link";
import { notFound } from "next/navigation";
import { AreaGrid } from "@/brands/spain/area-grid";
import { spain } from "@/brands/spain/guard";
import { CARD_SIZES, GRID, PropertyCard } from "@/brands/spain/property-card";
import { EnquirySection, GuideCards } from "@/brands/spain/sections";
import { Breadcrumbs, Credit, Prose } from "@/components/shared/bits";
import { Photo } from "@/components/shared/photo";
import { Button } from "@/components/ui/button";
import { withDefaults } from "@/lib/content-schema";
import { meta, type Params } from "@/lib/context";
import { getGuideCategories, getGuides, getLatest, getPage, getPublicAreas, getRegions, getAreas, isPreview } from "@/lib/data";
import { clip, plainText } from "@/lib/format";
import type { Img } from "@/lib/types";

type P = Params<{ slug: string; area: string }>;
async function load(params: P["params"]) {
  const { slug, area } = await params, c = await spain(params), site = c.site.id;
  const [regions, areas, preview] = await Promise.all([getRegions(site), getPublicAreas(site), isPreview()]);
  const r = regions.find((x) => x.slug === slug);
  const a = areas.find((x) => x.slug === area && x.region_id === r?.id) ?? (preview ? (await getAreas(site)).filter((x) => x.slug === area).map((x) => ({ ...x, count: 0 }))[0] : undefined);
  if (!r || !a) notFound();
  return { c, r, a, areas };
}
export async function generateMetadata({ params }: P) {
  if ((await params).site === "italy") return (await import("@/brands/italy/pages/area")).generateMetadata({ params });
  const { c, r, a } = await load(params);
  return meta(c, `/${r.slug}/${a.slug}/`, { title: `Property for sale in ${a.name}, ${r.name}`, description: a.summary || clip(plainText(a.content.introduction ?? ""), 155), seo: a.seo, image: a.hero });
}
const PARTS = [["lifestyle", "Everyday life"], ["characteristics", "What homes are like"], ["amenities", "Local amenities"], ["nearby", "Beaches and towns nearby"], ["transport", "Getting around"]] as const;
export default async function AreaPage({ params }: P) {
  if ((await params).site === "italy") return (await import("@/brands/italy/pages/area")).default({ params });
  const { c, r, a, areas } = await load(params), site = c.site.id;
  const [homes, guides, cats, home] = await Promise.all([getLatest(site, { area_id: a.id }), getGuides(site), getGuideCategories(site), getPage(site, "home")]);
  const near = (x: { lat: number | null; lng: number | null }) => Math.hypot(Number(x.lat) - Number(a.lat), Number(x.lng) - Number(a.lng));
  const related = areas.filter((x) => x.region_id === r.id && x.id !== a.id).sort((x, y) => near(x) - near(y)).slice(0, 4);
  const mine = guides.filter((g) => g.area_ids.includes(a.id)).slice(0, 3), gallery = ((a.content.gallery ?? []) as { image: Img | null }[]).filter((g) => g.image);
  return (
    <>
      <div className="wrap pt-6 md:pt-8"><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: r.name, href: `${c.base}/${r.slug}/` }, { name: a.name, href: `${c.base}/${r.slug}/${a.slug}/` }]} />
        <div className="flex flex-wrap items-end justify-between gap-6 pb-8 pt-8 md:pb-10"><div><h1 className="t-page">{a.name}</h1><p className="t-body mt-3 max-w-2xl text-muted">{a.summary}</p></div>
          {a.count > 0 && <Button asChild><Link href={`${c.base}/properties/?area=${a.slug}`}>{c.t.areas.homes(a.count)}</Link></Button>}</div></div>
      {a.hero && <div className="relative mx-auto h-72 max-w-[90rem] overflow-hidden md:h-[36rem] md:rounded-brand"><Photo img={a.hero} priority sizes="(min-width: 1440px) 1440px, 100vw" /><Credit text={a.hero.credit} /></div>}
      {a.content.introduction && <section className="section wrap grid gap-10 lg:grid-cols-12"><Prose html={a.content.introduction} className="lg:col-span-7 [&>p:first-child]:text-[1.375rem] [&>p:first-child]:leading-normal [&>p:first-child]:tracking-[-0.01em]" /></section>}
      {homes.length > 0 && <section className="section pt-0"><div className="wrap"><h2 className="t-section">Homes in {a.name}</h2><div className={`mt-8 md:mt-12 ${GRID}`}>{homes.map((p) => <PropertyCard key={p.id} p={p} lang={c.lang} place={a.name} sizes={CARD_SIZES} />)}</div></div></section>}
      {PARTS.some(([k]) => a.content[k]) && <section className="bg-sand"><div className="wrap section divide-y divide-ink/12">{PARTS.filter(([k]) => a.content[k]).map(([k, h]) => <div key={k} className="grid gap-3 py-8 first:pt-0 last:pb-0 md:grid-cols-12"><h2 className="t-sub md:col-span-4">{h}</h2><Prose html={a.content[k]} className="md:col-span-8" /></div>)}</div></section>}
      {gallery.length > 0 && <ul className="wrap grid gap-3 pt-[clamp(3.5rem,8.5vw,7.5rem)] sm:grid-cols-2 lg:grid-cols-3">{gallery.map((g, i) => <li key={i} className="relative aspect-[3/2] overflow-hidden rounded-brand"><Photo img={g.image} sizes="(min-width: 1024px) 33vw, 100vw" /><Credit text={g.image?.credit} /></li>)}</ul>}
      {mine.length > 0 && <section className="section wrap"><h2 className="t-section">Read before you visit</h2><div className="mt-8"><GuideCards guides={mine} categories={cats} lang={c.lang} /></div></section>}
      {related.length > 0 && <section className="section"><div className="wrap"><h2 className="t-section">Nearby areas</h2><div className="mt-8"><AreaGrid areas={related} lang={c.lang} region={() => r.slug} /></div></div></section>}
      <EnquirySection content={withDefaults("home", home?.content).enquiry} lang={c.lang} areas={areas} privacyHref={c.privacyHref} region={r.slug} />
    </>
  );
}

export const generateStaticParams = () => [];

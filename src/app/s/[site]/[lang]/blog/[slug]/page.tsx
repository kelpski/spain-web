import { notFound } from "next/navigation";
import { spain } from "@/brands/spain/guard";
import { CARD_SIZES, GRID, PropertyCard } from "@/brands/spain/property-card";
import { EnquirySection, GuideCards } from "@/brands/spain/sections";
import { Breadcrumbs, Credit, JsonLd, Prose } from "@/components/shared/bits";
import { Photo } from "@/components/shared/photo";
import { meta, type Params } from "@/lib/context";
import { withDefaults } from "@/lib/content-schema";
import { getAreas, getGuide, getGuideCategories, getGuides, getLatest, getPage, getPublicAreas } from "@/lib/data";
import { mediaUrl } from "@/lib/env";
import { date, plainText, readingMinutes, slugify } from "@/lib/format";

type P = Params<{ slug: string }>;
export async function generateMetadata({ params }: P) {
  const { slug } = await params, c = await spain(params), g = await getGuide(c.site.id, slug);
  if (!g) notFound();
  return meta(c, `/blog/${g.slug}/`, { title: g.title, description: g.excerpt, seo: g.seo, image: g.cover, type: "article" });
}
export default async function GuidePage({ params }: P) {
  const { slug } = await params, c = await spain(params), site = c.site.id, g = await getGuide(site, slug);
  if (!g) notFound();
  const [guides, cats, areas, all, homes, home] = await Promise.all([getGuides(site), getGuideCategories(site), getPublicAreas(site), getAreas(site), getLatest(site, { area_id: g.area_ids[0], region_id: g.area_ids[0] ? undefined : g.region_id ?? undefined }, 3), getPage(site, "home")]);
  const toc: { id: string; text: string }[] = [];
  const body = g.body.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, (_, inner: string) => { const text = plainText(inner); let id = slugify(text) || "part"; while (toc.some((x) => x.id === id)) id += "-2"; toc.push({ id, text }); return `<h2 id="${id}">${inner}</h2>`; });
  const related = guides.filter((x) => x.id !== g.id).sort((a, b) => Number(b.category_id === g.category_id) - Number(a.category_id === g.category_id)).slice(0, 3);
  const url = `${c.site.origin}${c.base}/blog/${g.slug}/`;
  return (
    <>
      <article className="wrap pt-6 md:pt-8">
        <Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: "Guides", href: `${c.base}/blog/` }, { name: g.title, href: `${c.base}/blog/${g.slug}/` }]} />
        <header className="max-w-4xl pb-10 pt-8 md:pt-12"><h1 className="t-page">{g.title}</h1><p className="t-body mt-5 max-w-2xl text-muted">{g.excerpt}</p>
          <p className="mt-5 text-[15px] text-muted">{g.author && `${g.author}. `}{c.t.guides.updated} <time dateTime={g.updated_at}>{date(g.updated_at)}</time>, {c.t.guides.read(readingMinutes(g.body))}{g.reviewed_by && `. Reviewed by ${g.reviewed_by}`}</p></header>
        {g.cover && <div className="relative h-64 overflow-hidden rounded-brand md:h-[32rem]"><Photo img={g.cover} priority sizes="(min-width: 1440px) 1312px, 100vw" /><Credit text={g.cover.credit} /></div>}
        <div className="grid gap-10 py-12 md:py-16 lg:grid-cols-12">
          {toc.length > 1 && <nav aria-label={c.t.guides.contents} className="h-fit rounded-brand bg-pale p-6 lg:sticky lg:top-28 lg:col-span-4"><h2 className="font-bold">{c.t.guides.contents}</h2><ol className="mt-2">{toc.map((x) => <li key={x.id}><a href={`#${x.id}`} className="block py-2 leading-snug text-primary underline-offset-4 hover:underline">{x.text}</a></li>)}</ol></nav>}
          <Prose html={body} className="lg:col-span-7 lg:col-start-6" />
        </div>
      </article>
      {homes.length > 0 && <section className="section border-t border-line"><div className="wrap"><h2 className="t-section">Homes to look at</h2><div className={`mt-8 md:mt-12 ${GRID}`}>{homes.map((p) => <PropertyCard key={p.id} p={p} lang={c.lang} place={all.find((a) => a.id === p.area_id)?.name ?? ""} sizes={CARD_SIZES} />)}</div></div></section>}
      {related.length > 0 && <section className="section bg-pale"><div className="wrap"><h2 className="t-section">{c.t.guides.related}</h2><div className="mt-8 md:mt-12"><GuideCards guides={related} categories={cats} lang={c.lang} /></div></div></section>}
      <EnquirySection content={withDefaults("home", home?.content).enquiry} lang={c.lang} areas={areas} privacyHref={c.privacyHref} />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.excerpt, datePublished: g.published_at, dateModified: g.updated_at, mainEntityOfPage: url, image: g.cover ? mediaUrl(g.cover.path) : undefined, author: { "@type": g.author ? "Person" : "Organization", name: g.author || c.site.name }, publisher: { "@id": `${c.site.origin}/#organization` } }} />
    </>
  );
}

export const generateStaticParams = () => [];

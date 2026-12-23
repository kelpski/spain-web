import { anySite, brand } from "@/brands";
import { Breadcrumbs } from "@/components/shared/bits";
import { meta, type Params } from "@/lib/context";
import { withDefaults } from "@/lib/content-schema";
import { getGuideCategories, getGuides, getPage } from "@/lib/data";

export async function generateMetadata({ params }: Params) {
  const c = await anySite(params), [p, g] = await Promise.all([getPage(c.site.id, "blog"), getGuides(c.site.id)]);
  return meta(c, "/blog/", { title: c._(brand(c.site.id).guides), description: c.words(withDefaults("blog", p?.content, c.site.id)).main.intro, seo: p?.seo, index: g.length > 0 });
}
export default async function Guides({ params }: Params) {
  const c = await anySite(params), [p, guides, cats] = await Promise.all([getPage(c.site.id, "blog"), getGuides(c.site.id), getGuideCategories(c.site.id)]);
  const B = brand(c.site.id), m = c.words(withDefaults("blog", p?.content, c.site.id)).main;
  return (
    <><B.PageHero title={m.headline} intro={m.intro}><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: c._(B.blog), href: `${c.base}/blog/` }]} /></B.PageHero>
      <section className="wrap pb-[clamp(3.5rem,8.5vw,7.5rem)]"><h2 className="sr-only">{c._("All guides")}</h2>{guides.length ? <B.GuideCards guides={guides} categories={cats} lang={c.lang} /> : <p className="text-muted">{c._("Our first guides are being reviewed and will appear here soon.")}</p>}</section></>
  );
}

import { spain } from "@/brands/spain/guard";
import { GuideCards, PageHero } from "@/brands/spain/sections";
import { Breadcrumbs } from "@/components/shared/bits";
import { meta, type Params } from "@/lib/context";
import { withDefaults } from "@/lib/content-schema";
import { getGuideCategories, getGuides, getPage } from "@/lib/data";

export async function generateMetadata({ params }: Params) {
  const c = await spain(params), [p, g] = await Promise.all([getPage(c.site.id, "blog"), getGuides(c.site.id)]);
  return meta(c, "/blog/", { title: "Guides to buying property in Spain", description: withDefaults("blog", p?.content).main.intro, seo: p?.seo, index: g.length > 0 });
}
export default async function Guides({ params }: Params) {
  const c = await spain(params), [p, guides, cats] = await Promise.all([getPage(c.site.id, "blog"), getGuides(c.site.id), getGuideCategories(c.site.id)]);
  const m = withDefaults("blog", p?.content).main;
  return (
    <><PageHero title={m.headline} intro={m.intro}><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: "Guides", href: `${c.base}/blog/` }]} /></PageHero>
      <section className="wrap pb-[clamp(3.5rem,8.5vw,7.5rem)]"><h2 className="sr-only">All guides</h2>{guides.length ? <GuideCards guides={guides} categories={cats} lang={c.lang} /> : <p className="text-muted">Our first guides are being reviewed and will appear here soon.</p>}</section></>
  );
}

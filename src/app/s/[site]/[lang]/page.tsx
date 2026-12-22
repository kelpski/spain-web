import { HoldingPage } from "@/brands/italy/holding-page";
import { SpainHome } from "@/brands/spain/home";
import { context, meta, type Params } from "@/lib/context";
import { withDefaults } from "@/lib/content-schema";
import { getPage } from "@/lib/data";

export async function generateMetadata({ params }: Params) {
  const { site, lang } = await params;
  const c = await context(site, lang), page = await getPage(site, "home"), h = withDefaults(site === "spain" ? "home" : "", page?.content);
  return meta(c, "/", { title: site === "spain" ? "Buy property in Spain: homes in Barcelona, Madrid and Mallorca" : c.site.name, absolute: true, seo: page?.seo, image: h.hero?.image, index: c.site.is_live });
}
export default async function Home({ params }: Params) {
  const { site, lang } = await params;
  const c = await context(site, lang);
  return c.site.id === "spain" ? <SpainHome c={c} /> : <HoldingPage name={c.site.name} />;
}

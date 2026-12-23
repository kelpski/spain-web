import { anySite } from "@/brands";
import { Home } from "@/brands/site/home";
import { meta, type Params } from "@/lib/context";
import { withDefaults } from "@/lib/content-schema";
import { getPage } from "@/lib/data";

const TITLES: Record<string, string> = { spain: "Buy property in Spain: homes in Barcelona, Madrid and Mallorca", italy: "Buy property in Italy: homes for sale, starting in Tuscany" };
export async function generateMetadata({ params }: Params) {
  const c = await anySite(params), page = await getPage(c.site.id, "home"), h = c.words(withDefaults("home", page?.content, c.site.id));
  return meta(c, "/", { title: c._(TITLES[c.site.id]), absolute: true, seo: page?.seo, image: h.hero?.image, index: c.site.is_live });
}
export default async function HomePage({ params }: Params) {
  return <Home c={await anySite(params)} />;
}

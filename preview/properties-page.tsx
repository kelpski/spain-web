import { spain } from "@/brands/spain/guard";
import { meta, type Params } from "@/lib/context";
import { getAreas, getFeatures, getLatest, getLifestyles, getRegions } from "@/lib/data";
import { PreviewSearch } from "./properties-client";
/** Static preview only: hands every home to the browser, which does the searching. */
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Params) { return meta(await spain(params), "/properties/", { title: "Homes for sale in Spain" }); }
export default async function Page({ params }: Params) {
  const c = await spain(params), site = c.site.id, [homes, regions, areas, lifestyles, features] = await Promise.all([getLatest(site, {}, 500), getRegions(site), getAreas(site), getLifestyles(site), getFeatures(site)]);
  return <PreviewSearch lang={c.lang} privacyHref={c.privacyHref} {...{ homes, regions, areas, lifestyles, features }} />;
}

import { anySite, brand } from "@/brands";
import { meta, type Params } from "@/lib/context";
import { getAreas, getFeatures, getLatest, getLifestyles, getRegions } from "@/lib/data";
import { PreviewSearch } from "./properties-client";
/** Static preview only: hands every home to the browser, which does the searching. */
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Params) { const c = await anySite(params); return meta(c, "/properties/", { title: `Homes for sale in ${brand(c.site.id).country}` }); }
export default async function Page({ params }: Params) {
  const c = await anySite(params), site = c.site.id, [homes, regions, areas, lifestyles, features] = await Promise.all([getLatest(site, {}, 500), getRegions(site), getAreas(site), getLifestyles(site), getFeatures(site)]);
  return <PreviewSearch site={site} country={brand(site).country} lang={c.lang} privacyHref={c.privacyHref} {...{ homes, regions, areas, lifestyles, features }} />;
}

import { anySite, brand } from "@/brands";
import { meta, type Params } from "@/lib/context";
import { getAreas, getFeatures, getLatest, getLifestyles, getRegions, getUsedFeatures } from "@/lib/data";
import { PreviewSearch } from "./properties-client";
/** Static preview only: hands every home to the browser, which does the searching. */
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Params) { const c = await anySite(params); return meta(c, "/properties/", { title: c._(`Homes for sale in ${brand(c.site.id).country}`) }); }
export default async function Page({ params }: Params) {
  const c = await anySite(params), site = c.site.id, [homes, regions, areas, lifestyles, features] = await Promise.all([getLatest(site, {}, 500), getRegions(site), getAreas(site), getLifestyles(site), site === "italy" ? getUsedFeatures(site) : getFeatures(site)]);
  const headings = Object.fromEntries([["", c._(`Homes for sale in ${brand(site).country}`)], ...regions.map((r) => [r.slug, site === "italy" ? c._("Homes for sale: {place}", { place: r.name }) : `Homes for sale in ${r.name}`])]);
  return <PreviewSearch site={site} headings={headings} lang={c.lang} privacyHref={c.privacyHref} {...{ homes, regions, areas, lifestyles, features }} />;
}

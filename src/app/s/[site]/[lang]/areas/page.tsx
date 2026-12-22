import { AreaGrid } from "@/brands/spain/area-grid";
import { Island } from "@/brands/spain/island";
import { PageHero } from "@/brands/spain/sections";
import { Breadcrumbs } from "@/components/shared/bits";
import { spain } from "@/brands/spain/guard";
import { meta, type Params } from "@/lib/context";
import { withDefaults } from "@/lib/content-schema";
import { getPage, getPublicAreas, getRegions } from "@/lib/data";

export async function generateMetadata({ params }: Params) {
  const c = await spain(params), page = await getPage(c.site.id, "areas");
  return meta(c, "/areas/", { title: "Areas of Mallorca: where to buy a home", description: "Compare the areas of Mallorca, from Palma and the south-west coast to Sóller and Pollença, and see the homes for sale in each.", seo: page?.seo });
}
export default async function Areas({ params }: Params) {
  const c = await spain(params), site = c.site.id;
  const [page, areas, regions] = await Promise.all([getPage(site, "areas"), getPublicAreas(site), getRegions(site)]);
  const m = withDefaults("areas", page?.content).main, region = (id: string) => regions.find((r) => r.id === id)?.slug ?? "mallorca";
  return (
    <>
      <div className="wrap grid items-end gap-8 pt-6 md:pt-8 lg:grid-cols-12">
        <div className="lg:col-span-6"><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: "Areas", href: `${c.base}/areas/` }]} />
          <h1 className="t-page mt-8">{m.headline}</h1><p className="t-body mt-5 max-w-xl text-muted">{m.intro}</p></div>
        <Island className="w-full lg:col-span-6" places={areas.filter((a) => a.lat).map((a) => ({ name: a.name, href: `${c.base}/${region(a.region_id)}/${a.slug}/`, lat: Number(a.lat), lng: Number(a.lng) }))} />
      </div>
      <div className="section wrap">{areas.length ? <AreaGrid areas={areas} lang={c.lang} region={region} /> : <PageHero title="" intro="Area guides are being written." />}</div>
    </>
  );
}

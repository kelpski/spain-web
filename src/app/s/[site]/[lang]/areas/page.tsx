import Link from "next/link";
import { AreaGrid } from "@/brands/spain/area-grid";
import { Breadcrumbs } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { spain } from "@/brands/spain/guard";
import { meta, type Params } from "@/lib/context";
import { withDefaults } from "@/lib/content-schema";
import { getPage, getPublicAreas, getRegions } from "@/lib/data";

export async function generateMetadata({ params }: Params) {
  if ((await params).site === "italy") return (await import("@/brands/italy/pages/areas")).generateMetadata({ params });
  const c = await spain(params), page = await getPage(c.site.id, "areas");
  return meta(c, "/areas/", { title: "Where to buy a home in Spain", description: "Compare Barcelona, Madrid and Mallorca area by area, and see the homes for sale in each.", seo: page?.seo });
}
export default async function Areas({ params }: Params) {
  if ((await params).site === "italy") return (await import("@/brands/italy/pages/areas")).default({ params });
  const c = await spain(params), site = c.site.id;
  const [page, areas, regions] = await Promise.all([getPage(site, "areas"), getPublicAreas(site), getRegions(site)]);
  const m = withDefaults("areas", page?.content).main, region = (id: string) => regions.find((r) => r.id === id)?.slug ?? "mallorca";
  const groups = regions.filter((r) => r.status === "published").map((r) => ({ r, list: areas.filter((a) => a.region_id === r.id) })).filter((g) => g.list.length);
  return (
    <>
      <div className="wrap pt-6 md:pt-8"><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: "Areas", href: `${c.base}/areas/` }]} />
        <h1 className="t-page mt-8">{m.headline}</h1><p className="t-body mt-5 max-w-2xl text-muted">{m.intro}</p>
        {groups.length > 1 && <nav aria-label="Places" className="mt-7 flex flex-wrap gap-2">{groups.map(({ r }) => <Button key={r.id} asChild variant="outline"><a href={`#${r.slug}`}>{r.name}</a></Button>)}</nav>}</div>
      {groups.length ? groups.map(({ r, list }) => <section key={r.id} id={r.slug} className="section wrap scroll-mt-16 border-b border-line last:border-0"><div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2"><h2 className="t-section">{r.name}</h2><Link href={`${c.base}/${r.slug}/`} className="link inline-flex min-h-11 items-center">About living in {r.name}</Link></div><div className="mt-8"><AreaGrid areas={list} lang={c.lang} region={region} /></div></section>)
        : <div className="section wrap"><p className="t-body text-muted">Area guides are being written.</p></div>}
    </>
  );
}

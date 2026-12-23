import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { withDefaults } from "@/lib/content-schema";
import type { Ctx } from "@/lib/context";
import { getAreas, getFinderHomes, getLifestyles, getPage, getRegions, getUsedFeatures } from "@/lib/data";
import { ChoiceProvider } from "./choice";
import { getMapData } from "./map-data";
import { Market } from "./market";
import { Opening } from "./opening";

const LIMIT = 300;
/** Three things and nothing else: the map, every home with one filter, and what we do. */
export async function Home({ c }: { c: Ctx }) {
  const { lang, base } = c, site = c.site.id;
  const [page, map, homes, areas, regions, lifestyles, features] = await Promise.all([getPage(site, "home"), getMapData(site), getFinderHomes(site, LIMIT), getAreas(site), getRegions(site), getLifestyles(site), getUsedFeatures(site)]);
  const h = c.words(withDefaults("home", page?.content, site)), offer = (h.offer.items as { title: string; text: string; href?: string; link?: string }[]).filter((x) => x.title);
  return (
    <ChoiceProvider site={site}>
      <Opening site={site} lang={lang} data={map} headline={h.hero.headline} image={h.hero.image} />
      <Market site={site} lang={lang} heading={h.market.heading} homes={homes} complete={homes.length < LIMIT} features={features} lifestyles={lifestyles.filter((l) => homes.some((x) => x.lifestyle_slugs.includes(l.slug))).map(({ slug, name }) => ({ slug, name }))}
        regions={regions.filter((r) => r.status === "published").map(({ id, slug, name }) => ({ id, slug, name }))} areas={areas.map((a) => ({ id: a.id, slug: a.slug, name: a.name, region: regions.find((r) => r.id === a.region_id)?.slug ?? "" }))} />
      {offer.length > 0 && <section className="bg-pale py-12 md:py-16"><div className="wrap"><h2 className="t-section">{h.offer.heading}</h2>
        <ul className="mt-7 grid gap-x-10 gap-y-8 sm:grid-cols-2 md:mt-9 lg:grid-cols-4">{offer.map((x) => <li key={x.title} className="flex flex-col border-t-2 border-primary pt-4"><h3 className="t-sub">{x.title}</h3><p className="mt-2 text-muted">{x.text}</p>{x.href?.startsWith("/") && x.link && <Link href={base + x.href} className="link mt-auto inline-flex min-h-11 items-center gap-1.5 pt-2">{x.link}<ArrowRight size={16} aria-hidden /></Link>}</li>)}</ul></div></section>}
    </ChoiceProvider>
  );
}

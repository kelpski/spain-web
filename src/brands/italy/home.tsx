import Link from "next/link";
import { Button } from "@/components/ui/button";
import { withDefaults } from "@/lib/content-schema";
import { COMPARE } from "@/lib/content-schema-italy";
import type { Ctx } from "@/lib/context";
import { getAreas, getFinderHomes, getGuideCategories, getGuides, getLifestyles, getPage, getPublicAreas, getPublishedPageSlugs, getRegions } from "@/lib/data";
import { ChoiceProvider } from "./choice";
import { Compare } from "./compare";
import { Finder } from "./finder";
import { Houses } from "./houses";
import { getMapData } from "./map-data";
import { Opening } from "./opening";
import { ContactPerson, EnquirySection, GuideCards } from "./sections";

const LIMIT = 300;
export async function ItalyHome({ c }: { c: Ctx }) {
  const { lang, base } = c, site = c.site.id;
  const [page, map, homes, areas, all, regions, settings, guides, categories, pages] = await Promise.all([getPage(site, "home"), getMapData(site), getFinderHomes(site, LIMIT), getPublicAreas(site), getAreas(site), getRegions(site), getLifestyles(site), getGuides(site), getGuideCategories(site), getPublishedPageSlugs(site)]);
  const h = withDefaults("home", page?.content, site), main = map.regions[0], complete = homes.length < LIMIT, ref = (x: { id: string; slug: string; name: string }) => ({ id: x.id, slug: x.slug, name: x.name });
  const lines = (a: (typeof areas)[number]) => Object.fromEntries(COMPARE.map(([k]) => [k, String(a.content[`compare_${k}`] ?? "")])), slug = (id: string) => regions.find((r) => r.id === id)?.slug;
  const compared = areas.filter((a) => slug(a.region_id) && Object.values(lines(a)).filter(Boolean).length > 1).map((a) => ({ slug: a.slug, name: a.name, hero: a.hero, count: a.count, href: `${base}/${slug(a.region_id)}/${a.slug}/`, lines: lines(a) }));
  const used = settings.filter((s) => homes.some((x) => x.lifestyle_slugs.includes(s.slug))), kinds: Record<string, number> = {};
  for (const x of homes) if (x.type) kinds[x.type] = (kinds[x.type] ?? 0) + 1;
  return (
    <ChoiceProvider start={{ region: main?.slug ?? "" }}>
      <Opening lang={lang} data={map} headline={h.hero.headline} image={h.hero.image} complete={complete} homes={homes.map((x) => ({ id: x.id, region_id: x.region_id, area_id: x.area_id, price: x.price, type: x.type, lifestyle_slugs: x.lifestyle_slugs }))} />
      {homes.length > 0 && <section className="section"><div className="wrap"><h2 className="t-section max-w-[18ch]">{h.finder.heading}</h2>{h.finder.text && <p className="t-body mt-4 max-w-2xl text-muted">{h.finder.text}</p>}
        <div className="mt-10 md:mt-14"><Finder lang={lang} homes={homes} complete={complete} regions={regions.map(ref)} areas={all.map(ref)} settings={used} /></div></div></section>}
      {compared.length > 1 && <section className="section bg-pale"><div className="wrap"><h2 className="t-section">{h.compare.heading || `Choose your ${main?.name ?? "Italy"}`}</h2>{h.compare.text && <p className="t-body mt-4 max-w-2xl text-muted">{h.compare.text}</p>}<div className="mt-8 md:mt-12"><Compare areas={compared} /></div></div></section>}
      <section className="section"><div className="wrap"><h2 className="t-section">{h.houses.heading}</h2>{h.houses.text && <p className="t-body mt-4 max-w-2xl text-muted">{h.houses.text}</p>}<Houses copy={h.houses} lang={lang} counts={complete ? kinds : {}} /></div></section>
      {h.how.steps?.length > 0 && <section className="section border-t border-line"><div className="wrap grid gap-x-16 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-5"><h2 className="t-section lg:sticky lg:top-28">{h.how.heading}</h2></div>
        <div className="lg:col-span-7"><ol>{(h.how.steps as { title: string; text: string }[]).map((s, i) => <li key={i} className="border-t border-line py-7 first:border-t-0 first:pt-0 md:py-9"><h3 className="t-sub">{s.title}</h3><p className="t-body mt-2.5 max-w-xl text-muted">{s.text}</p></li>)}</ol>
          {pages.some((p) => p.slug === "how-it-works") && h.how.cta && <Button asChild variant="outline" className="mt-2"><Link href={`${base}/how-it-works/`}>{h.how.cta}</Link></Button>}</div></div></section>}
      <EnquirySection content={h.enquiry} lang={lang} areas={areas} privacyHref={c.privacyHref} />
      {guides.length > 0 && <section className="section"><div className="wrap"><div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3"><h2 className="t-section">{h.guides.heading}</h2><Link href={`${base}/blog/`} className="link inline-flex min-h-11 items-center">{h.guides.cta}</Link></div><div className="mt-8 md:mt-12"><GuideCards guides={guides.slice(0, 3)} categories={categories} lang={lang} /></div></div></section>}
      <ContactPerson settings={c.site.settings} heading={h.contact.heading} lang={lang} />
    </ChoiceProvider>
  );
}

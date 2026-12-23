import Link from "next/link";
import { Button } from "@/components/ui/button";
import type { Ctx } from "@/lib/context";
import { withDefaults } from "@/lib/content-schema";
import { getAreaCounts, getAreas, getFinderHomes, getGuideCategories, getGuides, getLifestyles, getPage, getPublicAreas, getRegions } from "@/lib/data";
import { Atlas } from "./atlas";
import { Finder } from "./finder";
import { Places } from "./places";
import { ContactPerson, EnquirySection, GuideCards } from "./sections";

export async function SpainHome({ c }: { c: Ctx }) {
  const { lang, base } = c, site = c.site.id;
  const [page, homes, counts, areas, allAreas, regions, lifestyles, guides, categories] = await Promise.all([
    getPage(site, "home"), getFinderHomes(site), getAreaCounts(site), getPublicAreas(site), getAreas(site), getRegions(site), getLifestyles(site), getGuides(site), getGuideCategories(site)]);
  const h = withDefaults("home", page?.content);
  const live = regions.filter((r) => r.status === "published" && r.lat && r.lng);
  // One home from each place in turn, so the first cards show all of Spain and not only the place with the most homes.
  const turn = new Map<string, number>(), mixed = homes.map((p) => { const k = p.region_id ?? "", n = turn.get(k) ?? 0; turn.set(k, n + 1); return { p, n, r: live.findIndex((r) => r.id === k) }; }).sort((x, y) => x.n - y.n || x.r - y.r).map((x) => x.p);
  const options = areas.map((a) => ({ id: a.id, slug: a.slug, name: a.name, region: regions.find((r) => r.id === a.region_id)?.slug ?? "" }));
  return (
    <>
      <Atlas lang={lang} copy={h.hero} image={h.hero.image} areas={options} homes={homes.map((p) => ({ region: regions.find((r) => r.id === p.region_id)?.slug ?? "", area_id: p.area_id, price: p.price, type: p.type }))}
        places={live.map((r) => { const prices = homes.filter((p) => p.region_id === r.id && p.price).map((p) => p.price!); return { slug: r.slug, name: r.name, lead: r.content.lead ?? "", hero: r.hero, count: counts[r.id] ?? 0, from: prices.length ? Math.min(...prices) : null, lat: Number(r.lat), lng: Number(r.lng) }; })} />

      <section className="section"><div className="wrap grid gap-x-12 gap-y-5 lg:grid-cols-12">
        <h2 className="t-section lg:col-span-7">{h.intro.statement}</h2>
        <div className="lg:col-span-5"><p className="t-body text-muted">{h.intro.text}</p>
          <Link href={`${base}/how-it-works/`} className="link mt-4 inline-flex min-h-11 items-center">{h.intro.link}</Link></div>
      </div></section>

      {homes.length > 0 && (
        <section className="section pt-0"><div className="wrap">
          <h2 className="t-section">{h.featured.heading}</h2>{h.featured.text && <p className="t-body mt-4 max-w-2xl text-muted">{h.featured.text}</p>}
          <div className="mt-8 md:mt-10"><Finder lang={lang} homes={mixed} total={live.reduce((n, r) => n + (counts[r.id] ?? 0), 0)} places={live.map((r) => ({ id: r.id, slug: r.slug, name: r.name }))} lifestyles={lifestyles.map((l) => ({ slug: l.slug, name: l.name }))} areaNames={Object.fromEntries(allAreas.map((a) => [a.id, a.name]))} /></div>
        </div></section>
      )}

      {live.length > 0 && (
        <section className="section border-t border-line"><div className="wrap">
          <h2 className="t-section">{h.areas.heading}</h2><p className="t-body mt-4 max-w-2xl text-muted">{h.areas.text}</p>
          <div className="mt-8 md:mt-12"><Places lang={lang} places={live.map((r) => ({ slug: r.slug, name: r.name, hero: r.hero, count: counts[r.id] ?? 0, areas: areas.filter((a) => a.region_id === r.id).map((a) => ({ slug: a.slug, name: a.name })), facts: r.content.facts ?? [] }))} /></div>
        </div></section>
      )}

      <section className="section border-t border-line"><div className="wrap">
        <h2 className="t-section max-w-[18ch]">{h.how.heading}</h2>
        <ol className="mt-10 grid gap-10 md:mt-14 md:grid-cols-3 md:gap-8">
          {(h.how.steps as { title: string; text: string }[]).map((s, i) => (
            <li key={i} className="md:border-l md:border-line md:pl-8"><span className="font-head block text-5xl text-action" aria-hidden>{i + 1}</span><h3 className="mt-4 text-[1.625rem] leading-snug">{s.title}</h3><p className="mt-2 max-w-[38ch] text-muted">{s.text}</p></li>
          ))}
        </ol>
        <div className="mt-12"><Button asChild variant="outline"><Link href={`${base}/how-it-works/`}>{h.how.cta}</Link></Button></div>
      </div></section>

      <EnquirySection content={h.enquiry} lang={lang} areas={areas} privacyHref={c.privacyHref} />

      {guides.length > 0 && (
        <section className="section pb-0"><div className="wrap">
          <h2 className="t-section">{h.guides.heading}</h2>
          <div className="mt-8 md:mt-12"><GuideCards guides={guides.slice(0, 3)} categories={categories} lang={lang} /></div>
          <div className="mt-12"><Button asChild variant="outline"><Link href={`${base}/blog/`}>{h.guides.cta}</Link></Button></div>
        </div></section>
      )}
      <ContactPerson settings={c.site.settings} heading={h.contact.heading} lang={lang} />
    </>
  );
}

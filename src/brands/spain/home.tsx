import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Credit } from "@/components/shared/bits";
import { Photo } from "@/components/shared/photo";
import type { Ctx } from "@/lib/context";
import { withDefaults } from "@/lib/content-schema";
import { getAreas, getFeatured, getGuideCategories, getGuides, getLifestyles, getPage, getPublicAreas, getRegions } from "@/lib/data";
import { AreaGrid } from "./area-grid";
import { Island } from "./island";
import { CARD_SIZES, GRID, PropertyCard } from "./property-card";
import { SearchBar } from "./search-bar";
import { ContactPerson, EnquirySection, GuideCards, LifestyleRow } from "./sections";

export async function SpainHome({ c }: { c: Ctx }) {
  const { lang, base } = c, site = c.site.id;
  const [page, featured, areas, allAreas, regions, lifestyles, guides, categories] = await Promise.all([
    getPage(site, "home"), getFeatured(site), getPublicAreas(site), getAreas(site), getRegions(site), getLifestyles(site), getGuides(site), getGuideCategories(site)]);
  const h = withDefaults("home", page?.content);
  const region = (id: string) => regions.find((r) => r.id === id)?.slug ?? "mallorca";
  const place = (id: string | null) => allAreas.find((a) => a.id === id)?.name ?? "Mallorca";
  return (
    <>
      <section className="relative">
        <div className="relative flex h-[calc(100svh-17rem)] max-h-[52rem] min-h-[25rem] items-end overflow-hidden bg-primary md:h-[78svh] md:min-h-[34rem]">
          <Photo img={h.hero.image} priority sizes="100vw" position="50% 60%" />
          <div className="absolute inset-0 bg-[radial-gradient(120%_95%_at_0%_100%,rgb(10_48_60/.78)_0%,rgb(10_48_60/.45)_38%,transparent_68%)]" aria-hidden />
          <Credit top text={h.hero.image?.credit} />
          <div className="wrap relative pb-14 text-white md:pb-28">
            <p className="t-label">{h.hero.label}</p>
            <h1 className="t-hero mt-3 max-w-[13ch]">{h.hero.headline}</h1>
            <p className="t-body mt-4 max-w-[34rem] md:mt-5 md:text-xl">{h.hero.text}</p>
          </div>
        </div>
        <div className="wrap relative -mt-8 md:-mt-14"><SearchBar lang={lang} areas={areas} /></div>
      </section>

      <section className="section"><div className="wrap grid items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className="t-section">{h.intro.statement}</h2>
          <p className="t-body mt-6 max-w-[56ch] text-muted">{h.intro.text}</p>
          <Link href={`${base}/how-it-works/`} className="link mt-7 inline-flex min-h-11 items-center">{h.intro.link}</Link>
        </div>
        {areas.length > 0 && <Island className="hidden w-full lg:col-span-6 lg:block" places={areas.filter((a) => a.lat && a.lng).map((a) => ({ name: a.name, href: `${base}/${region(a.region_id)}/${a.slug}/`, lat: Number(a.lat), lng: Number(a.lng) }))} />}
      </div></section>

      {featured.length > 0 && (
        <section className="section pt-0"><div className="wrap">
          <p className="t-label text-primary">{h.featured.label}</p>
          <h2 className="t-section mt-2">{h.featured.heading}</h2>
          <div className={`mt-8 md:mt-12 ${GRID}`}>{featured.map((p) => <PropertyCard key={p.id} p={p} place={place(p.area_id)} lang={lang} sizes={CARD_SIZES} />)}</div>
          <div className="mt-12"><Button asChild variant="outline"><Link href={`${base}/properties/`}>View all properties</Link></Button></div>
        </div></section>
      )}

      {areas.length > 0 && (
        <section className="section bg-pale"><div className="wrap">
          <h2 className="t-section">{h.areas.heading}</h2><p className="t-body mt-4 max-w-2xl text-muted">{h.areas.text}</p>
          <div className="mt-8 md:mt-12"><AreaGrid areas={areas.slice(0, 8)} lang={lang} region={region} /></div>
        </div></section>
      )}
      <div className="pt-[clamp(3.5rem,8.5vw,7.5rem)]"><LifestyleRow items={lifestyles} lang={lang} heading={h.lifestyle.heading} /></div>

      <section className="section border-t border-line"><div className="wrap">
        <h2 className="t-section max-w-[18ch]">{h.how.heading}</h2>
        <ol className="mt-10 grid gap-10 md:mt-14 md:grid-cols-3 md:gap-8">
          {(h.how.steps as { title: string; text: string }[]).map((s, i) => (
            <li key={i} className="md:border-l md:border-line md:pl-8"><span className="block text-5xl font-light tracking-[-0.04em] text-primary" aria-hidden>{String(i + 1).padStart(2, "0")}</span><h3 className="mt-4 text-[1.375rem] font-bold leading-snug tracking-[-0.015em]">{s.title}</h3><p className="mt-2 max-w-[38ch] text-muted">{s.text}</p></li>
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

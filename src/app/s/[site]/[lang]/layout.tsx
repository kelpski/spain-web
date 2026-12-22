import type { Metadata, Viewport } from "next";
import "@/app/globals.css";
import { Footer } from "@/brands/spain/footer";
import { Header } from "@/brands/spain/header";
import { Consent } from "@/components/shared/consent";
import { JsonLd } from "@/components/shared/bits";
import { context, type Params } from "@/lib/context";
import { PAGE_SCHEMAS } from "@/lib/content-schema";
import { getGuides, getPublicAreas, getRegions, isPreview } from "@/lib/data";
import { IS_PRODUCTION } from "@/lib/env";
import { manrope } from "@/lib/fonts";

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };
// Pages are built on first visit, then served from the edge until staff change something.
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { site, lang } = await params;
  const c = await context(site, lang);
  return { title: { template: `%s | ${c.site.name}`, default: c.site.name }, icons: { icon: [{ url: `/brand/${c.site.id}-icon.svg`, type: "image/svg+xml" }], apple: `/brand/${c.site.id}-icon-180.png` }, formatDetection: { telephone: false } };
}

export default async function SiteLayout({ params, children }: Params & { children: React.ReactNode }) {
  const { site, lang } = await params;
  const c = await context(site, lang);
  if (c.site.id !== "spain") return <html lang={lang} data-scroll-behavior="smooth" data-site={site} className={manrope.variable}><body>{children}</body></html>;
  const [regions, areas, guides, preview] = await Promise.all([getRegions(site), getPublicAreas(site), getGuides(site), isPreview()]);
  const live = regions.filter((r) => r.status === "published");
  const { settings } = c.site;
  const nav = (settings.navigation.header ?? []).filter((n) => n.href !== "/blog/" || guides.length);
  return (
    <html lang={lang} data-site={site} className={manrope.variable} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col">
        <a href="#main" className="sr-only z-50 bg-white px-4 py-3 font-semibold text-primary focus:not-sr-only focus:fixed focus:left-2 focus:top-2">{c.t.skip}</a>
        {!IS_PRODUCTION && <p className="bg-accent px-4 py-1 text-center text-sm font-semibold text-ink">{preview ? <>Preview: you may be looking at unpublished content. <a className="underline" href={`/api/preview/?off=1&to=/${lang}/`}>Leave preview</a></> : "Test version. Listings and people shown here are sample content, not real offers."}</p>}
        {IS_PRODUCTION && preview && <p className="bg-accent px-4 py-1 text-center text-sm font-semibold text-ink">Preview: you may be looking at unpublished content. <a className="underline" href={`/api/preview/?off=1&to=/${lang}/`}>Leave preview</a></p>}
        <Header lang={lang} nav={nav} whatsapp={settings.contact.whatsapp} social={settings.social.accounts ?? []} labels={{ menu: c.t.menu, close: c.t.close, enquire: c.t.enquire }}
          regions={live.map((r) => ({ label: r.name, href: `/${r.slug}/`, areas: areas.filter((a) => a.region_id === r.id).map((a) => ({ label: a.name, href: `/${r.slug}/${a.slug}/` })) }))} />
        <main id="main" className="flex-1">{children}</main>
        <Footer lang={lang} settings={settings} regions={live} legal={c.legal.map((slug) => ({ slug, title: PAGE_SCHEMAS[slug].title }))} hasGuides={guides.length > 0} />
        <Consent cookieHref={c.legal.includes("cookies") ? `/${lang}/cookies/` : null} />
        <JsonLd data={{ "@context": "https://schema.org", "@graph": [
          { "@type": "Organization", "@id": `${c.site.origin}/#organization`, name: c.site.name, legalName: settings.company.legal_name || undefined, url: `${c.site.origin}/${lang}/`, email: settings.contact.email || undefined, telephone: settings.contact.phone || undefined, logo: `${c.site.origin}/brand/${site}-icon-180.png`, sameAs: settings.social.accounts?.map((s) => s.url) },
          { "@type": "WebSite", "@id": `${c.site.origin}/#website`, name: c.site.name, url: `${c.site.origin}/${lang}/`, inLanguage: lang, publisher: { "@id": `${c.site.origin}/#organization` } }] }} />
      </body>
    </html>
  );
}

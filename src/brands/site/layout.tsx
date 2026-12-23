import { JsonLd } from "@/components/shared/bits";
import { Consent } from "@/components/shared/consent";
import { PAGE_SCHEMAS } from "@/lib/content-schema";
import type { Ctx } from "@/lib/context";
import { getGuides, getPublishedPageSlugs, getRegions, isPreview } from "@/lib/data";
import { IS_PRODUCTION } from "@/lib/env";
import { cyrillic, fonts } from "@/lib/fonts";
import { WordsProvider } from "@/components/shared/words";
import { uiWords } from "@/lib/i18n/server";
import { Footer } from "./footer";
import { Header } from "./header";

export async function SiteLayout({ c, children }: { c: Ctx; children: React.ReactNode }) {
  const site = c.site.id, { lang, _ } = c, locales = c.site.published_locales, { settings } = c.site;
  const [regions, guides, pages, preview] = await Promise.all([getRegions(site), getGuides(site), getPublishedPageSlugs(site), isPreview()]);
  const live = regions.filter((r) => r.status === "published"), slugs = pages.map((p) => p.slug), bar = !IS_PRODUCTION || preview;
  const nav = (settings.navigation.header ?? []).filter((n) => (n.href !== "/blog/" || guides.length) && (n.href !== "/how-it-works/" || slugs.includes("how-it-works")) && (n.href !== "/sell/" || slugs.includes("sell")) && (n.href !== "/about-us/" || slugs.includes("about")));
  return (
    <html lang={lang} data-site={site} className={lang === "ru" ? `${fonts} ${cyrillic}` : fonts} data-scroll-behavior="smooth">
      <body className="flex min-h-dvh flex-col"><WordsProvider lang={lang} words={uiWords(lang, site)}>
        <a href="#main" className="sr-only z-50 bg-white px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:left-2 focus:top-2">{c.t.skip}</a>
        {bar && <p className="bg-primary px-4 py-1 text-center text-sm font-medium leading-6 text-white">{preview ? <>Preview: you may be looking at unpublished content. <a className="underline" href={`/api/preview/?off=1&to=/${lang}/`}>Leave preview</a></> : _("Test version. The homes shown here are samples, not real offers.")}</p>}
        <Header country={c.site.country} lang={lang} locales={locales} nav={nav} whatsapp={settings.contact.whatsapp} email={settings.contact.email} social={settings.social.accounts ?? []} labels={{ menu: c.t.menu, close: c.t.close }} regions={live.map((r) => ({ label: r.name, href: `/${r.slug}/` }))} />
        <main id="main" className="flex-1">{children}</main>
        <Footer country={c.site.country} lang={lang} locales={locales} _={_} privacyHref={c.privacyHref} settings={settings} regions={live} legal={c.legal.map((slug) => ({ slug, title: PAGE_SCHEMAS[slug].title }))} hasGuides={guides.length > 0} pages={slugs} />
        <Consent cookieHref={c.legal.includes("cookies") ? `/${lang}/cookies/` : null} />
        <JsonLd data={{ "@context": "https://schema.org", "@graph": [
          { "@type": "Organization", "@id": `${c.site.origin}/#organization`, name: c.site.name, legalName: settings.company.legal_name || undefined, url: `${c.site.origin}/${lang}/`, email: settings.contact.email || undefined, telephone: settings.contact.phone || undefined, logo: `${c.site.origin}/brand/${site}-icon-180.png`, sameAs: settings.social.accounts?.map((s) => s.url) },
          { "@type": "WebSite", "@id": `${c.site.origin}/#website`, name: c.site.name, url: `${c.site.origin}/${lang}/`, inLanguage: lang, publisher: { "@id": `${c.site.origin}/#organization` } }] }} />
      </WordsProvider></body>
    </html>
  );
}

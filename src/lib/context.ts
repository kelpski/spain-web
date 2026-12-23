import "server-only";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { LEGAL } from "./content-schema";
import { getPublishedPageSlugs, getSite } from "./data";
import { IS_PRODUCTION, mediaUrl } from "./env";
import { dict, hasDictionary } from "./i18n";
import { localise } from "./i18n/localise";
import { say, wordsFor } from "./i18n/server";
import { setLocale } from "./locale";
import type { Img, Seo } from "./types";

export type Params<T = object> = { params: Promise<{ site: string; lang: string } & T> };
/** Everything a page needs to know about where it is. Unknown websites and unpublished languages do not exist. */
export const context = cache(async (site: string, lang: string) => {
  if (!/^[a-z]{2}$/.test(lang)) notFound();
  const s = await getSite(site);
  if (!s || !s.published_locales.includes(lang) || !hasDictionary(lang, site)) notFound();
  setLocale(lang);
  const slugs = await getPublishedPageSlugs(site);
  return { site: s, lang, base: `/${lang}`, t: dict(lang, site), _: say(lang), words: <T>(content: T): T => localise(content, wordsFor(lang)), privacyHref: slugs.some((p) => p.slug === "privacy") ? `/${lang}/privacy/` : null, legal: LEGAL.filter((l) => slugs.some((p) => p.slug === l)) };
});
export type Ctx = Awaited<ReturnType<typeof context>>;

export function meta(c: Ctx, path: string, o: { title: string; description?: string; seo?: Seo; image?: Img | null; index?: boolean; absolute?: boolean; type?: "article" | "website" }): Metadata {
  const title = o.seo?.title || o.title, description = o.seo?.description || o.description || c._(c.site.settings.sharing.description ?? ""), url = `${c.site.origin}${c.base}${path}`;
  const image = o.seo?.image ?? o.image ?? c.site.settings.sharing.image;
  const images = image?.path ? [{ url: mediaUrl(image.path), width: image.width, height: image.height, alt: image.alt }] : [{ url: `${c.site.origin}/brand/${c.site.id}-share.png`, width: 1200, height: 630, alt: c.site.name }];
  return {
    title: o.absolute || o.seo?.title ? { absolute: title } : title, description, metadataBase: new URL(c.site.origin),
    alternates: { canonical: url, languages: c.site.published_locales.length > 1 ? { ...Object.fromEntries(c.site.published_locales.map((l) => [l, `${c.site.origin}/${l}${path}`])), "x-default": `${c.site.origin}/${c.site.default_locale}${path}` } : undefined },
    openGraph: { title, description, url, siteName: c.site.name, locale: c.lang, type: o.type ?? "website", images },
    twitter: { card: "summary_large_image" },
    robots: IS_PRODUCTION && o.index !== false ? { index: true, follow: true, "max-image-preview": "large" } : { index: false, follow: o.index === false && IS_PRODUCTION },
  };
}

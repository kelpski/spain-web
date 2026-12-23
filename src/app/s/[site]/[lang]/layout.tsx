import type { Metadata, Viewport } from "next";
import "@/app/globals.css";
import { SiteLayout } from "@/brands/site/layout";
import { context, type Params } from "@/lib/context";

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#ffffff" };
// Pages are built on first visit, then served from the edge until staff change something.
export const generateStaticParams = () => [];

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { site, lang } = await params;
  const c = await context(site, lang);
  return { title: { template: `%s | ${c.site.name}`, default: c.site.name }, icons: { icon: [{ url: `/brand/${c.site.id}-icon.svg`, type: "image/svg+xml" }], apple: `/brand/${c.site.id}-icon-180.png` }, formatDetection: { telephone: false } };
}

export default async function Layout({ params, children }: Params & { children: React.ReactNode }) {
  const { site, lang } = await params;
  return <SiteLayout c={await context(site, lang)}>{children}</SiteLayout>;
}

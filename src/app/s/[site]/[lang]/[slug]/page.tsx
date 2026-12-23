import { notFound } from "next/navigation";
import { anySite } from "@/brands";
import { regionMeta, RegionPage } from "@/brands/site/pages/region";
import { Breadcrumbs, Prose } from "@/components/shared/bits";
import { LEGAL } from "@/lib/content-schema";
import { meta, type Ctx, type Params } from "@/lib/context";
import { getPage, getRegions } from "@/lib/data";
import { clip, date, plainText } from "@/lib/format";
import type { Page } from "@/lib/types";

type P = Params<{ slug: string }>;
async function load(params: P["params"]) {
  const { slug } = await params, c = await anySite(params);
  if (LEGAL.includes(slug)) { const page = await getPage(c.site.id, slug); if (!page) notFound(); return { c, page }; }
  const region = (await getRegions(c.site.id)).find((r) => r.slug === slug);
  if (!region) notFound();
  return { c, region };
}
export async function generateMetadata({ params }: P) {
  const { c, page, region } = await load(params);
  if (page) return meta(c, `/${page.slug}/`, { title: c._(page.title), description: clip(plainText(page.content.main?.body ?? ""), 155), seo: page.seo });
  return regionMeta(c, region!);
}
export default async function OneSegment({ params }: P) {
  const { c, page, region } = await load(params);
  if (page) return <Legal c={c} page={page} />;
  return <RegionPage c={c} r={region!} />;
}
function Legal({ c, page }: { c: Ctx; page: Page }) {
  return <div className="wrap pb-24 pt-6 md:pt-8"><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: c._(page.title), href: `${c.base}/${page.slug}/` }]} /><h1 className="t-page mt-8">{c._(page.title)}</h1><p className="mt-3 text-muted">{c.t.guides.updated} {date(page.updated_at, undefined, c.lang)}</p><Prose html={page.content.main?.body ?? ""} className="mt-10" /></div>;
}
export const generateStaticParams = () => [];

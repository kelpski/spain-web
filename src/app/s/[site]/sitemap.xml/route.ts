import { getAreaCounts, getGuides, getPublicAreas, getPublishedPageSlugs, getRegions, getSite } from "@/lib/data";
import { IS_PRODUCTION } from "@/lib/env";
import { publicClient } from "@/lib/supabase/public";

const PATHS: Record<string, string> = { "how-it-works": "/how-it-works/", about: "/about-us/", sell: "/sell/", privacy: "/privacy/", cookies: "/cookies/", terms: "/terms/", "company-details": "/company-details/" };
/** Only addresses that are published, complete and meant to be found. */
export async function GET(_: Request, { params }: { params: Promise<{ site: string }> }) {
  const site = (await params).site, s = await getSite(site);
  if (!s) return new Response("Not found", { status: 404 });
  const urls: [string, string?][] = [["/"]];
  if (site === "spain") {
    const [regions, areas, guides, pages, counts, props] = await Promise.all([getRegions(site), getPublicAreas(site), getGuides(site), getPublishedPageSlugs(site), getAreaCounts(site),
      publicClient(site).from("properties").select("slug,updated_at").eq("site_id", site).in("is_test", IS_PRODUCTION ? [false] : [false, true]).in("status", ["available", "reserved"]).limit(5000)]);
    if (props.data?.length) urls.push(["/properties/"]);
    if (areas.length) urls.push(["/areas/"]);
    urls.push(["/contact-us/"]);
    for (const p of pages) if (PATHS[p.slug]) urls.push([PATHS[p.slug], p.updated_at]);
    for (const r of regions) if (r.content.introduction || counts[r.id]) urls.push([`/${r.slug}/`, r.updated_at]);
    for (const a of areas) urls.push([`/${regions.find((r) => r.id === a.region_id)?.slug}/${a.slug}/`, a.updated_at]);
    if (guides.length) urls.push(["/blog/"]);
    for (const g of guides) urls.push([`/blog/${g.slug}/`, g.updated_at]);
    for (const p of props.data ?? []) urls.push([`/properties/${p.slug}/`, p.updated_at]);
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${s.published_locales.flatMap((l) => urls.map(([p, d]) => `<url><loc>${s.origin}/${l}${p}</loc>${d ? `<lastmod>${new Date(d).toISOString()}</lastmod>` : ""}</url>`)).join("\n")}\n</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml" } });
}

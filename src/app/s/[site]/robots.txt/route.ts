import { getSite } from "@/lib/data";
import { IS_PRODUCTION } from "@/lib/env";
export async function GET(_: Request, { params }: { params: Promise<{ site: string }> }) {
  const s = await getSite((await params).site);
  const body = IS_PRODUCTION && s?.is_live ? `User-agent: *\nDisallow: /admin/\nDisallow: /api/\n\nSitemap: ${s.origin}/sitemap.xml\n` : "User-agent: *\nDisallow: /\n";
  return new Response(body, { headers: { "Content-Type": "text/plain" } });
}

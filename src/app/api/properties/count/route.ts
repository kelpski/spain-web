import { NextResponse, type NextRequest } from "next/server";
import { searchProperties } from "@/lib/data";
import { parseFilters } from "@/lib/search";
import { routingTable, siteForRequest } from "@/lib/site-host";
export async function GET(req: NextRequest) {
  const site = siteForRequest(req.headers.get("host") ?? "", (await routingTable()).domains, (n) => req.cookies.get(n)?.value);
  if (!site) return NextResponse.json({ total: 0 }, { status: 404 });
  const { total } = await searchProperties(site, parseFilters(Object.fromEntries(new URL(req.url).searchParams), site), "count");
  return NextResponse.json({ total });
}

import { NextResponse } from "next/server";
import { searchProperties } from "@/lib/data";
import { parseFilters } from "@/lib/search";
import { routingTable, siteForHost } from "@/lib/site-host";
export async function GET(req: Request) {
  const site = siteForHost(req.headers.get("host") ?? "", (await routingTable()).domains);
  if (!site) return NextResponse.json({ total: 0 }, { status: 404 });
  const { total } = await searchProperties(site, parseFilters(Object.fromEntries(new URL(req.url).searchParams)), "count");
  return NextResponse.json({ total });
}

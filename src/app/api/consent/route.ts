import { NextResponse } from "next/server";
import { z } from "zod";
import { routingTable, siteForHost } from "@/lib/site-host";
import { serviceClient } from "@/lib/supabase/service";

const body = z.object({ visitor_id: z.uuid(), analytics: z.boolean(), embeds: z.boolean(), version: z.string().max(20) });
export async function POST(req: Request) {
  const site = siteForHost(req.headers.get("host") ?? "", (await routingTable()).domains);
  const b = body.safeParse(await req.json().catch(() => null));
  if (!site || !b.success) return NextResponse.json({ error: "Invalid" }, { status: 400 });
  const { error } = await serviceClient().from("consent_records").insert({ site_id: site, subject: "cookies", visitor_id: b.data.visitor_id, choices: { analytics: b.data.analytics, embeds: b.data.embeds }, policy_version: b.data.version });
  return NextResponse.json({ ok: !error }, { status: error ? 500 : 200 });
}

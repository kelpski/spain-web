import { after, NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { sendDueEmails } from "@/lib/email";
import { formRequest, hashIp, human, no, NOT_HUMAN, UNREADABLE } from "@/lib/form-guard";
import { routingTable, siteForRequest } from "@/lib/site-host";
import { serviceClient } from "@/lib/supabase/service";

const body = z.discriminatedUnion("op", [
  z.object({ op: z.literal("subscribe"), email: z.string().trim().max(200).pipe(z.email()), lang: z.string().regex(/^[a-z]{2}$/), turnstile: z.string().max(4000).optional(), website: z.string().max(200).optional() }),
  z.object({ op: z.enum(["confirm", "stop"]), token: z.uuid() }),
]);
export async function POST(req: NextRequest) {
  // The “unsubscribe” button some mail programs show sends its own small form, straight from the mail provider.
  const one = req.nextUrl.searchParams.get("stop");
  if (one) {
    if (!z.uuid().safeParse(one).success) return no(400, UNREADABLE);
    const site = siteForRequest(req.headers.get("host") ?? "", (await routingTable()).domains, () => undefined);
    if (!site) return no(404, "Unknown website.");
    await serviceClient().rpc("newsletter_answer", { p_site: site, p_token: one, p_yes: false });
    return new NextResponse(null, { status: 200 });
  }
  const form = await formRequest(req);
  if ("stop" in form) return form.stop;
  const { site, json, ip } = form, input = body.safeParse(json), db = serviceClient();
  if (!input.success) return no(400, (json as { op?: string })?.op === "subscribe" ? "Enter an email address like name@example.com" : UNREADABLE);
  const b = input.data;
  if (b.op !== "subscribe") {
    const { data, error } = await db.rpc("newsletter_answer", { p_site: site, p_token: b.token, p_yes: b.op === "confirm" });
    if (error) return no(500, "That didn't work. Please try again.");
    return data ? NextResponse.json({ ok: true }) : no(410, "This link no longer works. Sign up again at the bottom of any page.");
  }
  if (b.website) return NextResponse.json({ ok: true });
  if (!(await human(b.turnstile, ip))) return no(403, NOT_HUMAN);
  const { data, error } = await db.rpc("newsletter_subscribe", { p: { site_id: site, email: b.email, locale: b.lang, policy_version: "2026-12", ip_hash: hashIp(ip) } });
  if (error) {
    if (error.message.includes("RATE_LIMITED")) return no(429, "You've sent several messages in a short time. Please wait ten minutes, or email us.");
    console.error("Sign-up not saved:", error.message);
    return no(500, "That didn't work. Please try again.");
  }
  if (data) after(() => sendDueEmails({ subscriber_id: data }).catch((e) => console.error("Email:", e.message)));
  return NextResponse.json({ ok: true }); // the same answer for a known address, so nobody can look up who subscribed
}

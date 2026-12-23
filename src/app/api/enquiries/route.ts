import { createHmac } from "node:crypto";
import { after, NextResponse, type NextRequest } from "next/server";
import { sendDueEmails } from "@/lib/email";
import { envelope, formsFor, sourceOf } from "@/lib/enquiry";
import { IS_PRODUCTION } from "@/lib/env";
import { secrets } from "@/lib/env.server";
import { routingTable, siteForRequest } from "@/lib/site-host";
import { serviceClient } from "@/lib/supabase/service";

const no = (status: number, error: string, extra: object = {}) => NextResponse.json({ error, ...extra }, { status });

async function human(token: string | undefined, ip: string) {
  if (!secrets.turnstile) return !IS_PRODUCTION; // the live site refuses to run without spam protection
  if (!token) return false;
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: new URLSearchParams({ secret: secrets.turnstile, response: token, remoteip: ip }), signal: AbortSignal.timeout(8000) });
    return ((await r.json()) as { success: boolean }).success;
  } catch { return false; }
}

export async function POST(req: NextRequest) {
  const origin = req.headers.get("origin"), host = req.headers.get("host") ?? "";
  if (origin && new URL(origin).host !== host) return no(403, "This request came from another website.");
  const site = siteForRequest(host, (await routingTable()).domains, (n) => req.cookies.get(n)?.value);
  if (!site) return no(404, "Unknown website.");
  const raw = await req.text();
  if (raw.length > 30_000) return no(413, "That message is too long.");
  let json: unknown;
  try { json = JSON.parse(raw); } catch { return no(400, "The form could not be read. Reload the page and try again."); }
  const env = envelope.safeParse(json);
  if (!env.success) return no(400, "The form could not be read. Reload the page and try again.");
  const input = env.data;
  if (input.website) return NextResponse.json({ ok: true }); // a bot filled the hidden field: accept quietly, save nothing
  if (input.type === "property" && !input.property_id) return no(400, "This form is missing its property. Reload the page and try again.");
  const parsed = formsFor(site)[input.type].safeParse(input.fields);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return no(422, "Please check the highlighted fields.", { fields });
  }
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  if (!(await human(input.turnstile, ip))) return no(403, "We couldn't confirm you're a person. Reload the page and try again.");

  const f = parsed.data as Record<string, string | undefined>;
  const db = serviceClient();
  const [area, region] = await Promise.all([
    f.area ? db.from("areas").select("id,region_id").eq("site_id", site).eq("slug", f.area).maybeSingle() : null,
    input.region ? db.from("regions").select("id").eq("site_id", site).eq("slug", input.region).maybeSingle() : null,
  ]);
  const { name, email, phone, preferred_contact, message, ...details } = f;
  delete details.area;
  const { data, error } = await db.rpc("submit_enquiry", {
    p: {
      site_id: site, type: input.type, name, email, phone: phone ?? null, preferred_contact: preferred_contact ?? null, message: message ?? "",
      details: Object.fromEntries(Object.entries(details).filter(([, v]) => v)), property_id: input.property_id ?? null,
      area_id: area?.data?.id ?? null, region_id: area?.data?.region_id ?? region?.data?.id ?? null, marketing_consent: input.marketing_consent, policy_version: "2026-12",
      source: sourceOf(input.attribution), attribution: input.attribution, idempotency_key: input.idempotency_key,
      ip_hash: ip && secrets.hash ? createHmac("sha256", secrets.hash).update(ip).digest("hex") : null,
    },
  });
  if (error) {
    if (error.message.includes("RATE_LIMITED")) return no(429, "You've sent several messages in a short time. Please wait ten minutes, or email us.");
    if (error.message.includes("PROPERTY_UNAVAILABLE")) return no(409, "This home is no longer available for enquiries.");
    console.error("Enquiry not saved:", error.message);
    return no(500, "Your message wasn't saved. Please try again, or email us.");
  }
  if (!data.duplicate) after(() => sendDueEmails(data.id).catch((e) => console.error("Email:", e.message)));
  return NextResponse.json({ ok: true });
}

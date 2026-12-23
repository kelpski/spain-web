import { after, NextResponse, type NextRequest } from "next/server";
import { sendDueEmails } from "@/lib/email";
import { envelope, formsFor, sourceOf } from "@/lib/enquiry";
import { formRequest, hashIp, human, no, NOT_HUMAN, UNREADABLE } from "@/lib/form-guard";
import { serviceClient } from "@/lib/supabase/service";

export async function POST(req: NextRequest) {
  const form = await formRequest(req);
  if ("stop" in form) return form.stop;
  const { site, json, ip } = form;
  const env = envelope.safeParse(json);
  if (!env.success) return no(400, UNREADABLE);
  const input = env.data;
  if (input.website) return NextResponse.json({ ok: true }); // a bot filled the hidden field: accept quietly, save nothing
  if (input.type === "property" && !input.property_id) return no(400, "This form is missing its property. Reload the page and try again.");
  const parsed = formsFor(site)[input.type].safeParse(input.fields);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const i of parsed.error.issues) fields[String(i.path[0])] ??= i.message;
    return no(422, "Please check the highlighted fields.", { fields });
  }
  if (!(await human(input.turnstile, ip))) return no(403, NOT_HUMAN);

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
      ip_hash: hashIp(ip),
    },
  });
  if (error) {
    if (error.message.includes("RATE_LIMITED")) return no(429, "You've sent several messages in a short time. Please wait ten minutes, or email us.");
    if (error.message.includes("PROPERTY_UNAVAILABLE")) return no(409, "This home is no longer available for enquiries.");
    console.error("Enquiry not saved:", error.message);
    return no(500, "Your message wasn't saved. Please try again, or email us.");
  }
  if (!data.duplicate) after(() => sendDueEmails({ enquiry_id: data.id }).catch((e) => console.error("Email:", e.message)));
  return NextResponse.json({ ok: true });
}

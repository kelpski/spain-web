import "server-only";
import { secrets } from "./env.server";
import { ENQUIRY_TYPES, BUDGETS, TIMEFRAMES, TYPES } from "./options";
import { serviceClient } from "./supabase/service";
import type { Json } from "./types";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const brand = { spain: { color: "#1F223E", pale: "#F4F4F6" }, italy: { color: "#3D4A2E", pale: "#EEF0E8" } } as Record<string, { color: string; pale: string }>;
export const adminUrl = () => process.env.ADMIN_URL || process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

export type EmailContext = { site: { id: string; name: string }; origin: string; contact: Json; company: Json; enquiry: Json; property?: { title: string; reference: string; slug: string } | null; area?: string | null };

function layout(c: EmailContext, body: string) {
  const b = brand[c.site.id] ?? brand.spain;
  const foot = [c.contact.email, c.contact.phone, c.company.legal_name, c.company.address].filter(Boolean).map(esc).join("<br>");
  return `<!doctype html><html lang="en"><body style="margin:0;background:#fff;font-family:'Hanken Grotesk',Helvetica,Arial,sans-serif;color:#1F223E;font-size:16px;line-height:1.6"><div style="max-width:580px;margin:0 auto;padding:32px 24px"><p style="margin:0 0 32px;font-weight:700;color:${b.color}">${esc(c.site.name)}</p>${body}<p style="margin:40px 0 0;padding-top:20px;border-top:1px solid #dddddd;color:#555454;font-size:14px">${foot}</p></div></body></html>`;
}
export function detailRows(c: EmailContext): [string, string][] {
  const e = c.enquiry, d = e.details ?? {};
  return ([
    ["Property", c.property ? `${c.property.title} (${c.property.reference})` : ""], ["Name", e.name], ["Email", e.email], ["Phone", e.phone], ["Contact by", e.preferred_contact],
    ["Area", c.area], ["Location", d.location], ["Property type", TYPES[d.property_type as keyof typeof TYPES]], ["Budget", BUDGETS[d.budget as keyof typeof BUDGETS]],
    ["Timeframe", TIMEFRAMES[d.timeframe as keyof typeof TIMEFRAMES]], ["Asking price", d.asking_price], ["Message", e.message],
  ] as [string, string | undefined | null][]).filter((r): r is [string, string] => !!r[1]);
}
const table = (rows: [string, string][]) => `<table role="presentation" style="width:100%;border-collapse:collapse;margin:24px 0">${rows.map(([k, v]) => `<tr><td style="padding:8px 16px 8px 0;color:#555454;vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:8px 0;white-space:pre-wrap">${esc(v)}</td></tr>`).join("")}</table>`;

export function renderEmail(template: string, c: EmailContext): { subject: string; html: string; text: string } {
  const e = c.enquiry, rows = detailRows(c), p = c.property;
  if (template === "notification") {
    const link = `${adminUrl()}/admin/enquiries/${e.id}/`;
    const kind = ENQUIRY_TYPES[e.type as keyof typeof ENQUIRY_TYPES].toLowerCase();
    return {
      subject: `New ${kind} enquiry from ${e.name}${p ? `, ${p.reference}` : ""}`,
      html: layout(c, `<h1 style="font-size:26px;line-height:1.2;margin:0 0 8px">New ${kind} enquiry</h1><p style="margin:0;color:#555454">Source: ${esc(e.source)}</p>${table(rows)}<a href="${esc(link)}" style="display:inline-block;background:${(brand[c.site.id] ?? brand.spain).color};color:#fff;text-decoration:none;font-weight:600;padding:14px 24px;border-radius:10px">Open in the admin panel</a>`),
      text: `New ${kind} enquiry\nSource: ${e.source}\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nOpen in the admin panel: ${link}`,
    };
  }
  const first = String(e.name).split(" ")[0];
  const [subject, next] = ({
    confirmation_property: [`Your enquiry about ${p?.title ?? "a property"}`, "We'll check the current availability with the local agency and come back to you with answers. If you'd like to see the home, the agency arranges the viewing."],
    confirmation_requirements: ["We have your property requirements", "We'll go through them with our local agencies and write to you about homes that fit. If we need to know more first, we'll ask."],
    confirmation_seller: ["We have your property details", "We'll look at which local agency suits your property and contact you before we share anything with them."],
    confirmation_contact: ["We have your message", "A person will read it and reply."],
  } as Record<string, [string, string]>)[template] ?? ["We have your message", "A person will read it and reply."];
  const url = p ? `${c.origin}/en/properties/${p.slug}/` : null;
  const own = rows.filter(([k]) => !["Name", "Email"].includes(k));
  return {
    subject,
    html: layout(c, `<h1 style="font-size:26px;line-height:1.2;margin:0 0 16px">Thank you, ${esc(first)}</h1><p style="margin:0">${esc(next)}</p>${table(own)}${url ? `<p><a href="${esc(url)}" style="color:${(brand[c.site.id] ?? brand.spain).color}">See the property page</a></p>` : ""}<p style="color:#555454">If anything here is wrong, just reply to this email.</p>`),
    text: `Thank you, ${first}\n\n${next}\n\n${own.map(([k, v]) => `${k}: ${v}`).join("\n")}${url ? `\n\n${url}` : ""}\n\nIf anything here is wrong, just reply to this email.\n\n${c.site.name}`,
  };
}

/** Sends whatever is due. A failure is recorded and retried later with growing gaps; the enquiry itself is never at risk. */
export async function sendDueEmails(enquiryId?: string, limit = 20) {
  const db = serviceClient();
  const { data: jobs, error } = await db.rpc("claim_email_jobs", { p_limit: limit, p_enquiry: enquiryId ?? null });
  if (error) throw new Error(error.message);
  let sent = 0, failed = 0;
  for (const job of (jobs ?? []) as Json[]) {
    try {
      if (!secrets.resend) throw new Error("RESEND_API_KEY is not configured");
      const [{ data: enquiry }, { data: site }, { data: settings }, { data: domain }] = await Promise.all([
        db.from("enquiries").select("*").eq("id", job.enquiry_id).single(), db.from("sites").select("id,name").eq("id", job.site_id).single(),
        db.from("site_settings").select("key,value").eq("site_id", job.site_id), db.from("site_domains").select("host").eq("site_id", job.site_id).eq("is_primary", true).maybeSingle(),
      ]);
      const s = Object.fromEntries((settings ?? []).map((x) => [x.key, x.value])) as Json;
      const from = s.notifications?.from_email;
      if (!from) throw new Error("No sender address in Settings → Notifications");
      const { data: property } = enquiry!.property_id ? await db.from("properties").select("title,reference,slug").eq("id", enquiry!.property_id).maybeSingle() : { data: null };
      const { data: area } = enquiry!.area_id ? await db.from("areas").select("name").eq("id", enquiry!.area_id).maybeSingle() : { data: null };
      const origin = process.env.NEXT_PUBLIC_APP_ENV === "production" && domain ? `https://${domain.host}` : (process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000");
      const mail = renderEmail(job.template, { site: site!, origin, contact: s.contact ?? {}, company: s.company ?? {}, enquiry: enquiry!, property, area: area?.name });
      const res = await fetch(`${secrets.resendUrl}/emails`, {
        method: "POST", headers: { Authorization: `Bearer ${secrets.resend}`, "Content-Type": "application/json", "Idempotency-Key": job.id },
        body: JSON.stringify({ from: `${site!.name} <${from}>`, to: [job.recipient], reply_to: job.template === "notification" ? enquiry!.email : s.notifications?.reply_to || s.contact?.email || undefined, ...mail }),
        signal: AbortSignal.timeout(10_000),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(`${res.status} ${body.message ?? ""}`.trim());
      await db.from("email_jobs").update({ status: "sent", sent_at: new Date().toISOString(), provider_id: body.id ?? null, last_error: null }).eq("id", job.id);
      sent++;
    } catch (e) {
      const last = job.attempts >= 6;
      await db.from("email_jobs").update({ status: last ? "failed" : "queued", last_error: String((e as Error).message).slice(0, 500), next_attempt_at: new Date(Date.now() + 60_000 * 5 ** Math.min(job.attempts, 5)).toISOString() }).eq("id", job.id);
      failed++;
    }
  }
  return { sent, failed };
}

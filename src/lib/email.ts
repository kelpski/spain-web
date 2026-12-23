import "server-only";
import { secrets } from "./env.server";
import { IS_PRODUCTION, mediaUrl, siteOrigin } from "./env";
import { ENQUIRY_TYPES, BUDGETS, TIMEFRAMES, vocabulary } from "./options";
import { area as m2, clip, money, plainText } from "./format";
import { hasDictionary } from "./i18n";
import { english, type Say } from "./i18n/say";
import { say } from "./i18n/server";
import { serviceClient } from "./supabase/service";
import type { Json } from "./types";

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const b = { color: "#1F223E", muted: "#555454", line: "#dddddd", button: "#A71C22", radius: "99px", font: "'Hanken Grotesk'" }; // one look for both websites; the name in the heading says which
export const adminUrl = () => process.env.ADMIN_URL || process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

export type EmailContext = { site: { id: string; name: string }; origin: string; contact: Json; company: Json; enquiry: Json; _?: Say; property?: { title: string; reference: string; slug: string } | null; area?: string | null };

type Letter = Pick<EmailContext, "site" | "contact" | "company">;
const button = (href: string, label: string) => `<a href="${esc(href)}" style="display:inline-block;background:${b.button};color:#fff;text-decoration:none;font-weight:600;padding:14px 24px;border-radius:${b.radius}">${esc(label)}</a>`;
const heading = (text: string) => `<h1 style="font-size:26px;line-height:1.2;margin:0 0 16px">${esc(text)}</h1>`;
function layout(c: Letter, body: string, lang = "en") {
  const foot = [c.contact.email, c.contact.phone, c.company.legal_name, c.company.address].filter(Boolean).map(esc).join("<br>");
  return `<!doctype html><html lang="${lang}"><body style="margin:0;background:#fff;font-family:${b.font},Helvetica,Arial,sans-serif;color:${b.color};font-size:16px;line-height:1.6"><div style="max-width:580px;margin:0 auto;padding:32px 24px"><p style="margin:0 0 32px;font-weight:700;color:${b.color}">${esc(c.site.name)}</p>${body}<p style="margin:40px 0 0;padding-top:20px;border-top:1px solid ${b.line};color:${b.muted};font-size:14px">${foot}</p></div></body></html>`;
}
export function detailRows(c: EmailContext): [string, string][] {
  const e = c.enquiry, d = e.details ?? {};
  return ([
    ["Property", c.property ? `${c.property.title} (${c.property.reference})` : ""], ["Name", e.name], ["Email", e.email], ["Phone", e.phone], ["Contact by", e.preferred_contact],
    ["Area", c.area], ["Location", d.location], ["Property type", vocabulary(c.site.id).types[d.property_type]], ["Budget", BUDGETS[d.budget as keyof typeof BUDGETS]],
    ["Timeframe", TIMEFRAMES[d.timeframe as keyof typeof TIMEFRAMES]], ["Asking price", d.asking_price], ["Message", e.message],
  ] as [string, string | undefined | null][]).filter((r): r is [string, string] => !!r[1]);
}
const table = (rows: [string, string][]) => `<table role="presentation" style="width:100%;border-collapse:collapse;margin:24px 0">${rows.map(([k, v]) => `<tr><td style="padding:8px 16px 8px 0;color:${b.muted};vertical-align:top;white-space:nowrap">${esc(k)}</td><td style="padding:8px 0;white-space:pre-wrap">${esc(v)}</td></tr>`).join("")}</table>`;

export function renderEmail(template: string, c: EmailContext): { subject: string; html: string; text: string } {
  const e = c.enquiry, rows = detailRows(c), p = c.property;
  if (template === "notification") {
    const link = `${adminUrl()}/admin/enquiries/${e.id}/`;
    const kind = ENQUIRY_TYPES[e.type as keyof typeof ENQUIRY_TYPES].toLowerCase();
    return {
      subject: `New ${kind} enquiry from ${e.name}${p ? `, ${p.reference}` : ""}${c.site.id === "spain" ? "" : ` (${c.site.name})`}`,
      html: layout(c, `<h1 style="font-size:26px;line-height:1.2;margin:0 0 8px">New ${kind} enquiry</h1><p style="margin:0;color:${b.muted}">Source: ${esc(e.source)}</p>${table(rows)}${button(link, "Open in the admin panel")}`),
      text: `New ${kind} enquiry\nSource: ${e.source}\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nOpen in the admin panel: ${link}`,
    };
  }
  const _ = c._ ?? english, first = String(e.name).split(" ")[0];
  const [subject, next] = ({
    confirmation_property: [_("Your enquiry about {title}", { title: p?.title ?? "" }), "We'll check the current availability with the local agency and come back to you with answers. If you'd like to see the home, the agency arranges the viewing."],
    confirmation_requirements: ["We have your property requirements", "We'll go through them with our local agencies and write to you about homes that fit. If we need to know more first, we'll ask."],
    confirmation_seller: ["We have your property details", "We'll look at which local agency suits your property and contact you before we share anything with them."],
    confirmation_contact: ["We have your message", "A person will read it and reply."],
  } as Record<string, [string, string]>)[template] ?? ["We have your message", "A person will read it and reply."];
  const url = p ? `${c.origin}/${_.lang}/properties/${p.slug}/` : null;
  const own = rows.filter(([k]) => !["Name", "Email"].includes(k)).map(([k, v]): [string, string] => [_(k), ["Property type", "Budget", "Timeframe"].includes(k) ? _(v) : v]);
  return {
    subject: _(subject),
    html: layout(c, `${heading(_("Thank you, {name}", { name: first }))}<p style="margin:0">${esc(_(next))}</p>${table(own)}${url ? `<p><a href="${esc(url)}" style="color:${b.color}">${esc(_("See the property page"))}</a></p>` : ""}<p style="color:${b.muted}">${esc(_("If anything here is wrong, just reply to this email."))}</p>`, _.lang),
    text: `${_("Thank you, {name}", { name: first })}\n\n${_(next)}\n\n${own.map(([k, v]) => `${k}: ${v}`).join("\n")}${url ? `\n\n${url}` : ""}\n\n${_("If anything here is wrong, just reply to this email.")}\n\n${c.site.name}`,
  };
}

/** The home someone sent in: thanks to them, a notice to the Owner. */
export function submissionEmail(template: string, c: Letter & { _: Say; row: Json }) {
  const { _, row: r } = c, d = r.details as Json, { types, conditions } = vocabulary(c.site.id), own = template === "submission_notification", t = own ? english : _;
  const rows = ([
    ...(own ? [["Name", r.name], ["Email", r.email], ["Phone", r.phone]] : []),
    [t("Property type"), t(types[d.property_type] ?? "")], [t("Location"), d.location], [t("Asking price"), d.asking_price && money(d.asking_price, "EUR", t.lang)], [t("Bedrooms"), d.bedrooms], [t("Bathrooms"), d.bathrooms],
    [t("Living area (m²)"), d.living_area && m2(d.living_area, t.lang)], [t("Land"), d.land_area && m2(d.land_area, t.lang)], [t("Condition"), d.condition && t(conditions[d.condition] ?? "")], [t("Photographs"), r.photo_count], [t("Description"), own ? clip(d.description ?? "", 600) : d.description],
  ] as [string, string | number | undefined][]).filter((x) => x[1]).map(([k, v]): [string, string] => [k, String(v)]), plain = rows.map(([k, v]) => `${k}: ${v}`).join("\n");
  if (own) { const link = `${adminUrl()}/admin/submissions/${r.id}/`; return { subject: `New home sent in by ${r.name} (${c.site.name})`, html: layout(c, `${heading("Someone wants to sell a home")}<p style="margin:0">It is not on the website. Read it, then accept or decline it.</p>${table(rows)}${button(link, "Open in the admin panel")}`), text: `Someone wants to sell a home. It is not on the website. Read it, then accept or decline it.\n\n${plain}\n\nOpen in the admin panel: ${link}` }; }
  const hello = _("Thank you, {name}", { name: String(r.name).split(" ")[0] }), next = _("We have your home. We read every home that is sent in and reply to you. Nothing is published before we have spoken."), wrong = _("If anything here is wrong, just reply to this email.");
  return { subject: _("We have your home"), html: layout(c, `${heading(hello)}<p style="margin:0">${esc(next)}</p>${table(rows)}<p style="color:${b.muted}">${esc(wrong)}</p>`, _.lang), text: `${hello}\n\n${next}\n\n${plain}\n\n${wrong}\n\n${c.site.name}` };
}
type Listed = { title: string; slug: string; price: number | null; currency: string; place: string; image: string | null };
/** The confirmation, and the weekly list of homes that were added. */
export function newsletterEmail(template: string, c: Letter & { _: Say; origin: string; token: string; homes?: Listed[] }) {
  const { _ } = c, page = `${c.origin}/${_.lang}/newsletter/?t=${c.token}`;
  if (template === "newsletter_confirm") {
    const ask = _("Press the button to confirm that you want an email when homes have been added."), ignore = _("If you didn't ask for this, do nothing. You won't hear from us again.");
    return { subject: _("Please confirm your email address"), html: layout(c, `${heading(_("New homes by email"))}<p style="margin:0 0 24px">${esc(ask)}</p>${button(page, _("Confirm my address"))}<p style="margin:24px 0 0;color:${b.muted}">${esc(ignore)}</p>`, _.lang), text: `${ask}\n\n${page}\n\n${ignore}\n\n${c.site.name}` };
  }
  const homes = c.homes ?? [], stop = `${page}&stop=1`, link = (h: Listed) => `${c.origin}/${_.lang}/properties/${h.slug}/`, price = (h: Listed) => (h.price ? money(h.price, h.currency, _.lang) : _("Price on request")), title = _.n("{n} new home|{n} new homes", homes.length), end = _("Stop these emails"), why = _("You get this email because you signed up on our website.");
  return {
    subject: `${title}: ${clip(plainText(homes[0]?.title ?? ""), 60)}`,
    html: layout(c, `${heading(title)}${homes.map((h) => `<div style="margin:0 0 32px">${h.image ? `<a href="${esc(link(h))}"><img src="${esc(h.image)}" alt="" width="532" style="display:block;width:100%;height:auto;margin:0 0 12px"></a>` : ""}<a href="${esc(link(h))}" style="color:${b.color};font-weight:700;font-size:18px">${esc(h.title)}</a><br><span style="color:${b.muted}">${esc([h.place, price(h)].filter(Boolean).join(", "))}</span></div>`).join("")}${button(`${c.origin}/${_.lang}/properties/`, _("See all homes"))}<p style="margin:32px 0 0;color:${b.muted};font-size:14px">${esc(why)} <a href="${esc(stop)}" style="color:${b.muted}">${esc(end)}</a></p>`, _.lang),
    text: `${title}\n\n${homes.map((h) => `${h.title}\n${[h.place, price(h)].filter(Boolean).join(", ")}\n${link(h)}`).join("\n\n")}\n\n${why}\n${end}: ${stop}`,
    headers: { "List-Unsubscribe": `<${c.origin}/api/newsletter/?stop=${c.token}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  };
}

type Mail = { subject: string; html: string; text: string; headers?: Record<string, string> };
type About = { site: { id: string; name: string }; origin: string; contact: Json; company: Json };
/** Writes the email a job asks for. `null` means it is no longer wanted. */
async function compose(db: ReturnType<typeof serviceClient>, job: Json, about: About, fallback?: string): Promise<{ mail: Mail; reply?: string } | null> {
  const { id } = about.site;
  if (job.submission_id) {
    const { data: row } = await db.from("property_submissions").select("*").eq("id", job.submission_id).maybeSingle();
    return row && { mail: submissionEmail(job.template, { ...about, _: say(row.locale), row }), reply: job.template === "submission_notification" ? row.email : fallback };
  }
  if (job.subscriber_id) {
    const { data: s } = await db.from("newsletter_subscribers").select("status,token,locale").eq("id", job.subscriber_id).maybeSingle();
    if (!s || s.status !== (job.template === "newsletter" ? "confirmed" : "pending")) return null;
    const mail = { ...about, _: say(s.locale), token: s.token };
    if (job.template !== "newsletter") return { mail: newsletterEmail(job.template, mail), reply: fallback };
    let q = db.from("properties").select("id,title,slug,price,currency,cover,area_id").eq("site_id", id).eq("status", "available").is("deleted_at", null).gt("published_at", job.data.since).lte("published_at", job.created_at);
    if (IS_PRODUCTION) q = q.eq("is_test", false);
    const [{ data: homes }, { data: areas }] = await Promise.all([q.order("published_at", { ascending: false }).limit(6), db.from("areas").select("id,name").eq("site_id", id)]);
    if (!homes?.length) return null;
    const ids = [...homes.map((h) => h.id), ...homes.map((h) => h.area_id).filter(Boolean)], { data: words } = s.locale === "en" ? { data: [] } : await db.from("translations").select("entity_id,fields").eq("locale", s.locale).eq("status", "published").in("entity_id", ids);
    const local = (x: string, text: string) => (words?.find((w) => w.entity_id === x)?.fields as Json | undefined)?.[text] ?? text;
    return { mail: newsletterEmail(job.template, { ...mail, homes: homes.map((h) => { const a = areas?.find((x) => x.id === h.area_id); return { title: local(h.id, h.title), slug: h.slug, price: h.price, currency: h.currency, place: a ? mail._(local(a.id, a.name)) : "", image: h.cover?.path ? mediaUrl(h.cover.path) : null }; }) }), reply: fallback };
  }
  const { data: enquiry } = await db.from("enquiries").select("*").eq("id", job.enquiry_id).single();
  const { data: property } = enquiry!.property_id ? await db.from("properties").select("title,reference,slug").eq("id", enquiry!.property_id).maybeSingle() : { data: null };
  const { data: area } = enquiry!.area_id ? await db.from("areas").select("name").eq("id", enquiry!.area_id).maybeSingle() : { data: null };
  // The confirmation is written in the language of the page the form was on.
  const lang = String(enquiry!.attribution?.submission_page ?? "").match(/^\/([a-z]{2})\//)?.[1] ?? "en";
  return { mail: renderEmail(job.template, { ...about, enquiry: enquiry!, property, area: area?.name, _: say(hasDictionary(lang, id) ? lang : "en") }), reply: job.template === "notification" ? enquiry!.email : fallback };
}

export type EmailsFor = { enquiry_id?: string; submission_id?: string; subscriber_id?: string };
/** Sends whatever is due. A failure is recorded and retried later with growing gaps; what people sent us is never at risk. */
export async function sendDueEmails(only: EmailsFor = {}, limit = 20) {
  const db = serviceClient();
  const { data: jobs, error } = await db.rpc("claim_email_jobs", { p_limit: limit, p_enquiry: only.enquiry_id ?? null, p_submission: only.submission_id ?? null, p_subscriber: only.subscriber_id ?? null });
  if (error) throw new Error(error.message);
  let sent = 0, failed = 0;
  for (const job of (jobs ?? []) as Json[]) {
    try {
      if (!secrets.resend) throw new Error("RESEND_API_KEY is not configured");
      const [{ data: site }, { data: settings }, { data: domain }] = await Promise.all([
        db.from("sites").select("id,name").eq("id", job.site_id).single(), db.from("site_settings").select("key,value").eq("site_id", job.site_id),
        db.from("site_domains").select("host").eq("site_id", job.site_id).eq("is_primary", true).maybeSingle(),
      ]);
      const s = Object.fromEntries((settings ?? []).map((x) => [x.key, x.value])) as Json, from = s.notifications?.from_email;
      if (!from) throw new Error("No sender address in Settings → Notifications");
      const made = await compose(db, job, { site: site!, origin: siteOrigin(job.site_id, domain?.host), contact: s.contact ?? {}, company: s.company ?? {} }, s.notifications?.reply_to || s.contact?.email || undefined);
      if (!made) { await db.from("email_jobs").delete().eq("id", job.id); continue; }
      const res = await fetch(`${secrets.resendUrl}/emails`, {
        method: "POST", headers: { Authorization: `Bearer ${secrets.resend}`, "Content-Type": "application/json", "Idempotency-Key": job.id },
        body: JSON.stringify({ from: `${site!.name} <${from}>`, to: [job.recipient], reply_to: made.reply, ...made.mail }),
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

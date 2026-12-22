import { toCsv } from "@/lib/admin/csv";
import { aboutOf, enquiries } from "@/lib/admin/enquiries";
import { allRows } from "@/lib/admin/shared";
import type { Json } from "@/lib/types";
import { requireOwner } from "@/lib/admin/session";
import { BUDGETS, ENQUIRY_TYPES, STAGES, TIMEFRAMES } from "@/lib/options";
const send = (body: string, name: string, type = "text/csv; charset=utf-8") => new Response(body, { headers: { "Content-Type": type, "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" } });
export async function GET(req: Request) {
  const s = await requireOwner(), q = Object.fromEntries(new URL(req.url).searchParams) as Record<string, string | undefined>, day = new Date().toISOString().slice(0, 10), at = <T extends object>(o: T, k: string) => (o as Record<string, string>)[k] ?? k ?? "";
  if (q.kind === "contacts") {
    const rows: unknown[][] = [["Name", "Email", "Phone", "Marketing consent", "Consent given", "Notes", "Added"]]; const t = (q.q ?? "").replace(/[%_,()*\\"]/g, " ").trim();
    const list = await allRows<Json>((a, b) => { let r = s.db.from("contacts").select("*"); if (t) r = r.or(`name.ilike.%${t}%,email.ilike.%${t}%,phone.ilike.%${t}%`); if (q.consent) r = r.eq("marketing_consent", q.consent === "yes"); return r.order("created_at", { ascending: false }).order("id").range(a, b); }); for (const c of list) rows.push([c.name, c.email, c.phone, c.marketing_consent ? "yes" : "no", c.marketing_consent_at, c.notes, c.created_at]); return send(toCsv(rows), `contacts-${day}.csv`);
  }
  if (q.kind === "contact" && /^[0-9a-f-]{36}$/.test(q.id ?? "")) {
    const [c, e, r] = await Promise.all([s.db.from("contacts").select("name,email,phone,notes,marketing_consent,marketing_consent_at,created_at").eq("id", q.id!).maybeSingle(), s.db.from("enquiries").select("id,type,name,email,phone,preferred_contact,message,details,source,attribution,marketing_consent,created_at").eq("contact_id", q.id!), s.db.from("consent_records").select("subject,choices,policy_version,created_at").eq("contact_id", q.id!)]);
    if (!c.data) return new Response("Not found", { status: 404 }); const i = e.data?.length ? await s.db.from("introductions").select("enquiry_id,introduced_at,method").in("enquiry_id", e.data.map((x) => x.id)) : { data: [] };
    return send(JSON.stringify({ exported_at: new Date().toISOString(), contact: c.data, enquiries: e.data, introductions: i.data, consent: r.data }, null, 2), `personal-data-${day}.json`, "application/json");
  }
  const list = await allRows<Json>(async (a, b) => ({ data: (await enquiries(s, q, a, b)).list, error: null })), rows: unknown[][] = [["Received", "Type", "Stage", "Name", "Email", "Phone", "Prefers", "About", "Budget", "Timeframe", "Message", "Source", "Campaign", "Marketing consent", "Follow-up"]];
  for (const e of list) rows.push([e.created_at, at(ENQUIRY_TYPES, e.type), at(STAGES, e.stage), e.name, e.email, e.phone, e.preferred_contact, aboutOf(e), e.details?.budget ? at(BUDGETS, e.details.budget) : "", e.details?.timeframe ? at(TIMEFRAMES, e.details.timeframe) : "", e.message, e.source, e.attribution?.utm_campaign, e.marketing_consent ? "yes" : "no", e.next_follow_up]);
  return send(toCsv(rows), `enquiries-${day}.csv`);
}

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActButton } from "@/components/admin/act-button";
import { DealForm } from "@/components/admin/deal-form";
import { Card, Head, opts } from "@/components/admin/ui";
import { deleteDeal } from "@/lib/admin/crm";
import { requireOwner } from "@/lib/admin/session";
import { date } from "@/lib/format";
import type { Json } from "@/lib/types";
export const metadata: Metadata = { title: "Deal" };
export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ enquiry?: string }> }) {
  const { id } = await params, q = await searchParams, s = await requireOwner(), fresh = id === "new", ok = (x?: string) => !!x && /^[0-9a-f-]{36}$/.test(x); if (!fresh && !ok(id)) notFound();
  let v: Json = { stage: "introduced", currency: "EUR", payment_status: "not_due", site_id: s.site ?? "" };
  if (!fresh) { const [d, f] = await Promise.all([s.db.from("deals").select("*").eq("id", id).maybeSingle(), s.db.from("deal_financials").select("*").eq("deal_id", id).maybeSingle()]); if (!d.data) notFound(); v = { ...v, ...f.data, ...d.data, notes: f.data?.notes ?? "" }; }
  else if (ok(q.enquiry)) { const [{ data: e }, { data: i }] = await Promise.all([s.db.from("enquiries").select("*").eq("id", q.enquiry).maybeSingle(), s.db.from("introductions").select("introduced_at").eq("enquiry_id", q.enquiry).order("introduced_at").limit(1)]); if (e) v = { ...v, title: e.name, site_id: e.site_id, contact_id: e.contact_id, enquiry_id: e.id, property_id: e.property_id, agency_id: e.agency_id, introduced_on: i?.[0]?.introduced_at?.slice(0, 10) }; }
  const sites = v.site_id ? [v.site_id] : s.siteIds;
  const [c, p, a, e] = await Promise.all([s.db.from("contacts").select("id,name,email").order("name").limit(1000), s.db.from("properties").select("id,title,reference").in("site_id", sites).order("reference", { ascending: false }).limit(1000), s.db.from("agencies").select("id,name").in("site_id", sites).order("name"), s.db.from("enquiries").select("id,name,created_at").in("site_id", sites).order("created_at", { ascending: false }).limit(1000)]);
  return <><Head title={fresh ? "New deal" : v.title} back={{ href: "/admin/deals/", label: "All deals" }} /><Card className="max-w-3xl"><DealForm key={id} id={fresh ? null : id} value={v} sites={s.sites.map((x) => [x.id, x.country])} contacts={(c.data ?? []).map((x) => [x.id, x.email ? `${x.name}, ${x.email}` : x.name])} properties={(p.data ?? []).map((x) => [x.id, `${x.reference} ${x.title}`])} agencies={opts(a.data)} enquiries={(e.data ?? []).map((x) => [x.id, `${x.name}, ${date(x.created_at)}`])} /></Card>
    {!fresh && <div className="mt-5"><ActButton variant="danger" size="sm" to="/admin/deals/" action={deleteDeal.bind(null, id)} confirm={{ title: "Delete this deal?", text: "The deal and its financial details are deleted. This can't be undone.", action: "Delete deal" }}>Delete deal</ActButton></div>}</>;
}

import type { Metadata } from "next";
import Link from "next/link";
import { agencyFields } from "@/components/admin/agency-fields";
import { FormDialog } from "@/components/admin/record-form";
import { Empty, Filters, Head, Pick, Search, Table, Tag } from "@/components/admin/ui";
import { saveAgency } from "@/lib/admin/crm";
import { requireOwner } from "@/lib/admin/session";
import { AGENCY_STATUS } from "@/lib/options";
export const metadata: Metadata = { title: "Agencies" };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams, s = await requireOwner(); let r = s.db.from("agencies").select("*").in("site_id", s.siteIds); const t = (q.q ?? "").replace(/[%_,()*\\"]/g, " ").trim(); if (t) r = r.ilike("name", `%${t}%`); if (q.status) r = r.eq("status", q.status);
  const [{ data }, { data: props }] = await Promise.all([r.order("name").limit(500), s.db.from("property_private").select("agency_id").in("site_id", s.siteIds).not("agency_id", "is", null).limit(5000)]), n = new Map<string, number>(); for (const p of props ?? []) n.set(p.agency_id, (n.get(p.agency_id) ?? 0) + 1);
  return <><Head title="Agencies" note={`${data?.length ?? 0} ${data?.length === 1 ? "agency" : "agencies"}`}><FormDialog title="Add agency" button="Add agency" submit="Add agency" to="/admin/agencies/:id/" action={saveAgency.bind(null, null)} value={{ site_id: s.site ?? "", status: "prospect" }} fields={agencyFields({ sites: s.sites.map((x) => [x.id, x.country]) })} /></Head>
    <Filters action="/admin/agencies/"><Search value={q.q} placeholder="Agency name" /><Pick name="status" label="Status" value={q.status} options={AGENCY_STATUS} /></Filters>
    {!data?.length ? <div className="card"><Empty>{t || q.status ? "Nothing matches these filters." : "No agencies yet. Add the first partner, then connect properties to it."}</Empty></div> : <Table label="Agencies" head={["Agency", "Status", "Country", "Phone", "Properties"]} rows={data.map((a) => ({ key: a.id, cells: [<Link key="n" className="font-semibold hover:underline" href={`/admin/agencies/${a.id}/`}>{a.name}</Link>, <Tag key="s" tone={a.status}>{AGENCY_STATUS[a.status as keyof typeof AGENCY_STATUS]}</Tag>, a.country, a.phone, String(n.get(a.id) ?? 0)] }))} />}</>;
}

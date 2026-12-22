import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Filters, Head, Pager, Pick, Search, Table } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { requireOwner } from "@/lib/admin/session";
import { date } from "@/lib/format";
export const metadata: Metadata = { title: "Contacts" };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams, s = await requireOwner(), page = Math.max(1, Number(q.page) || 1), size = 50; let r = s.db.from("contacts").select("*", { count: "exact" });
  const t = (q.q ?? "").replace(/[%_,()*\\"]/g, " ").trim(); if (t) r = r.or(`name.ilike.%${t}%,email.ilike.%${t}%,phone.ilike.%${t}%`); if (q.consent) r = r.eq("marketing_consent", q.consent === "yes");
  const { data, count } = await r.order("created_at", { ascending: false }).range((page - 1) * size, page * size - 1), u = (o: object) => `?${new URLSearchParams(Object.entries({ ...q, ...o }).filter((x): x is [string, string] => !!x[1]))}`;
  return <><Head title="Contacts" note={`${count ?? 0} people, shared by all websites`}><Button size="sm" variant="subtle" asChild><a href={`/admin/api/export/${u({ kind: "contacts", page: "" })}`} download>Export</a></Button></Head>
    <Filters action="/admin/contacts/"><Search value={q.q} placeholder="Name, email or phone" /><Pick name="consent" label="Marketing email" value={q.consent} options={{ yes: "Agreed", no: "Not agreed" }} /></Filters>
    {!data?.length ? <div className="card"><Empty>{t || q.consent ? "Nobody matches." : "No contacts yet. Each enquiry adds the person who sent it."}</Empty></div> : <Table label="Contacts" head={["Name", "Email", "Phone", "Marketing email", "Since"]} rows={data.map((c) => ({ key: c.id, cells: [<Link key="n" className="font-semibold hover:underline" href={`/admin/contacts/${c.id}/`}>{c.name}</Link>, <span key="e" className="break-all">{c.email}</span>, c.phone, c.marketing_consent ? "Agreed" : "No", date(c.created_at)] }))} />}
    <Pager page={page} total={count ?? 0} size={size} href={(n) => u({ page: String(n) })} /></>;
}

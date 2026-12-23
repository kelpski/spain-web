import type { Metadata } from "next";
import Link from "next/link";
import { Board } from "@/components/admin/enquiry-controls";
import { Empty, Filters, Head, opts, Pager, Pick, Search, Table, Tag } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { aboutOf, enquiries } from "@/lib/admin/enquiries";
import { requireOwner } from "@/lib/admin/session";
import { cn } from "@/lib/cn";
import { date, dateTime } from "@/lib/format";
import { ENQUIRY_TYPES, STAGES } from "@/lib/options";
export const metadata: Metadata = { title: "Enquiries" };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams, s = await requireOwner(), board = q.view === "board", page = Math.max(1, Number(q.page) || 1), size = 25;
  const [{ list, total }, { data: agencies }] = await Promise.all([enquiries(s, q, board ? 0 : (page - 1) * size, board ? 299 : page * size - 1), s.db.from("agencies").select("id,name").in("site_id", s.siteIds).order("name")]);
  const link = (o: Record<string, string | undefined>) => { const u = new URLSearchParams(); for (const [k, x] of Object.entries({ ...q, ...o })) if (x) u.set(k, x); return `?${u}`; };
  const many = s.siteIds.length > 1, country = (id: string) => s.sites.find((x) => x.id === id)?.country ?? "";
  const today = new Date().toISOString().slice(0, 10), short = { day: "numeric", month: "short" } as const, filtered = Object.keys(q).some((k) => !["view", "page"].includes(k) && q[k]);
  return <>
    <Head title="Enquiries" note={`${total} ${total === 1 ? "enquiry" : "enquiries"}`}><div className="flex rounded-brand border border-line bg-white p-0.5">{([["", "Table"], ["board", "Board"]] as const).map(([v, l]) => <Link key={l} href={link({ view: v || undefined, page: undefined })} aria-current={(q.view ?? "") === v || undefined} className={cn("grid h-9 place-items-center rounded-lg px-3 font-medium max-md:h-10", (q.view ?? "") === v && "bg-pale text-primary")}>{l}</Link>)}</div><Button size="sm" variant="subtle" asChild><a href={`/admin/api/export/${link({ kind: "enquiries", view: undefined, page: undefined })}`} download>Export</a></Button></Head>
    <Filters action="/admin/enquiries/">{q.view && <input type="hidden" name="view" value={q.view} />}<Search value={q.q} placeholder="Name, email, phone or words" /><Pick name="type" label="Type" value={q.type} options={ENQUIRY_TYPES} />{!board && <Pick name="stage" label="Stage" value={q.stage} options={STAGES} />}<Pick name="agency_id" label="Agency" value={q.agency_id} options={opts(agencies)} /><Pick name="due" label="Follow-up" value={q.due} options={{ "1": "Due now" }} /></Filters>
    {!list.length ? <div className="card"><Empty>{filtered ? "Nothing matches these filters." : "No enquiries yet. They appear here the moment someone sends a form on the website."}</Empty></div>
      : board ? <><Board items={list.map((e) => ({ id: e.id, name: e.name, type: e.type, stage: e.stage, about: [many && country(e.site_id), aboutOf(e)].filter(Boolean).join(", "), when: date(e.created_at, short), due: e.next_follow_up ? date(e.next_follow_up, short) : null }))} />{total > 300 && <p className="mt-2 text-muted">The board shows the newest 300. Use the filters or the table for older ones.</p>}</>
        : <Table label="Enquiries" head={["Person", ...(many ? ["Website"] : []), "Type", "About", "Stage", "Source", "Received", "Follow-up"]} rows={list.map((e) => ({ key: e.id, cells: [<span key="n"><Link href={`/admin/enquiries/${e.id}/`} className="font-semibold hover:underline">{e.name}</Link><span className="block text-sm text-muted">{e.email}</span></span>, ...(many ? [country(e.site_id)] : []), ENQUIRY_TYPES[e.type as keyof typeof ENQUIRY_TYPES], aboutOf(e), <Tag key="s" tone={e.stage}>{STAGES[e.stage as keyof typeof STAGES]}</Tag>, e.source, <span key="d" className="whitespace-nowrap" title={dateTime(e.created_at)}>{date(e.created_at, short)}</span>, e.next_follow_up ? <Tag key="f" tone={e.next_follow_up <= today ? "overdue" : ""}>{date(e.next_follow_up, short)}</Tag> : ""] }))} />}
    {!board && <Pager page={page} total={total} size={size} href={(n) => link({ page: String(n) })} />}
  </>;
}

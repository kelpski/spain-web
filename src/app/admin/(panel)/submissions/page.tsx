import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Filters, Head, Pager, Pick, Search, Table, Tag } from "@/components/admin/ui";
import { requireOwner } from "@/lib/admin/session";
import { date, money } from "@/lib/format";
import { SUBMISSION_STATUS, vocabulary } from "@/lib/options";
import type { Json } from "@/lib/types";
export const metadata: Metadata = { title: "Homes sent in" };
const SIZE = 25;
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams, s = await requireOwner(), page = Math.max(1, Number(q.page) || 1);
  let r = s.db.from("property_submissions").select("id,site_id,status,name,email,details,photo_count,created_at", { count: "exact" }).in("site_id", s.siteIds);
  if (q.status) r = r.eq("status", q.status);
  const t = (q.q ?? "").replace(/[%_,()*\\"]/g, " ").trim(); if (t) r = r.or(`name.ilike.%${t}%,email.ilike.%${t}%`);
  const { data, count, error } = await r.order("created_at", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1); if (error) throw new Error(error.message);
  const list = (data ?? []) as Json[], total = count ?? 0;
  return <><Head title="Homes sent in" note="Homes that visitors want to sell through the website. Nothing here is public. Accepting one makes a draft property." />
    <Filters action="/admin/submissions/"><Search value={q.q} placeholder="Name or email" /><Pick name="status" label="Status" value={q.status} options={SUBMISSION_STATUS} /></Filters>
    {!list.length ? <div className="card"><Empty>{q.q || q.status ? "Nothing matches these filters." : "No homes yet. They appear here when someone fills in “Sell my property” on the Italian website."}</Empty></div>
      : <Table label="Homes sent in" head={["Home", "From", "Asking price", "Photographs", "Status", "Received"]} rows={list.map((x) => ({ key: x.id, cells: [<Link key="h" href={`/admin/submissions/${x.id}/`} className="font-semibold hover:underline">{vocabulary(x.site_id).types[x.details.property_type]}, {x.details.location}</Link>, <span key="n">{x.name}<span className="block text-sm text-muted">{x.email}</span></span>, x.details.asking_price ? money(x.details.asking_price) : "", x.photo_count, <Tag key="s" tone={{ new: "new", accepted: "available", declined: "lost" }[x.status as string]}>{SUBMISSION_STATUS[x.status as keyof typeof SUBMISSION_STATUS]}</Tag>, date(x.created_at, { day: "numeric", month: "short" })] }))} />}
    <Pager page={page} total={total} size={SIZE} href={(n) => `?${new URLSearchParams({ ...(q.q && { q: q.q }), ...(q.status && { status: q.status }), page: String(n) })}`} /></>;
}

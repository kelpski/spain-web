import type { Metadata } from "next";
import { ActButton } from "@/components/admin/act-button";
import { Empty, Filters, Head, Pager, Pick, Search, Table, Tag } from "@/components/admin/ui";
import { requireOwner } from "@/lib/admin/session";
import { removeSubscriber } from "@/lib/admin/submissions";
import { date } from "@/lib/format";
import { LANGUAGES } from "@/lib/i18n/say";
import { SUBSCRIBER_STATUS } from "@/lib/options";
export const metadata: Metadata = { title: "Newsletter" };
const SIZE = 50;
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams, s = await requireOwner(), page = Math.max(1, Number(q.page) || 1), base = () => s.db.from("newsletter_subscribers").select("id,email,locale,status,asked_at,confirmed_at", { count: "exact" }).in("site_id", s.siteIds);
  let r = base(); if (q.status) r = r.eq("status", q.status);
  const t = (q.q ?? "").replace(/[%_,()*\\"]/g, " ").trim(); if (t) r = r.ilike("email", `%${t}%`);
  const [{ data, count, error }, { count: active }] = await Promise.all([r.order("asked_at", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1), base().eq("status", "confirmed").limit(1)]); if (error) throw new Error(error.message);
  return <><Head title="Newsletter" note={`${active ?? 0} confirmed. They get an email at most once a week, only when homes have been published. It is written and sent automatically.`} />
    <Filters action="/admin/newsletter/"><Search value={q.q} placeholder="Email" /><Pick name="status" label="Status" value={q.status} options={SUBSCRIBER_STATUS} /></Filters>
    {!data?.length ? <div className="card"><Empty>{q.q || q.status ? "Nothing matches these filters." : "Nobody has signed up yet. The form is at the bottom of every page of the Italian website."}</Empty></div>
      : <Table label="Subscribers" head={["Email", "Language", "Status", "Signed up", ""]} rows={data.map((x) => ({ key: x.id, cells: [<span key="e" className="break-all font-semibold">{x.email}</span>, LANGUAGES[x.locale] ?? x.locale, <Tag key="s" tone={{ confirmed: "available", pending: "reserved", unsubscribed: "lost" }[x.status as string]}>{SUBSCRIBER_STATUS[x.status as keyof typeof SUBSCRIBER_STATUS]}</Tag>, date(x.asked_at), <ActButton key="d" variant="danger" action={removeSubscriber.bind(null, x.id)} confirm={{ title: "Remove this address?", text: "It is deleted from the list and gets no more emails.", action: "Remove" }}>Remove</ActButton>] }))} />}
    <Pager page={page} total={count ?? 0} size={SIZE} href={(n) => `?${new URLSearchParams({ ...(q.q && { q: q.q }), ...(q.status && { status: q.status }), page: String(n) })}`} /></>;
}

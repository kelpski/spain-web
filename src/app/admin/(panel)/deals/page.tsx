import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Filters, Head, Pick, Search, Table, Tag } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { requireOwner } from "@/lib/admin/session";
import { date, money } from "@/lib/format";
import { DEAL_STAGES, PAYMENT } from "@/lib/options";
export const metadata: Metadata = { title: "Deals" };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams, s = await requireOwner(); let r = s.db.from("deals").select("*").in("site_id", s.siteIds); const t = (q.q ?? "").replace(/[%_,()*\\"]/g, " ").trim(); if (t) r = r.ilike("title", `%${t}%`); if (q.stage) r = r.eq("stage", q.stage);
  const { data } = await r.order("updated_at", { ascending: false }).limit(300), { data: fin } = data?.length ? await s.db.from("deal_financials").select("*").in("deal_id", data.map((d) => d.id)) : { data: [] }, f = new Map((fin ?? []).map((x) => [x.deal_id, x]));
  return <><Head title="Deals" note="Only owners see this section."><Button size="sm" asChild><Link href="/admin/deals/new/">Add deal</Link></Button></Head><Filters action="/admin/deals/"><Search value={q.q} placeholder="Name of the deal" /><Pick name="stage" label="Stage" value={q.stage} options={DEAL_STAGES} /></Filters>
    {!data?.length ? <div className="card"><Empty>{t || q.stage ? "Nothing matches these filters." : "No deals yet. Start one from an enquiry once the agency has been introduced."}</Empty></div> : <Table label="Deals" head={["Deal", "Stage", "Sale price", "Commission", "Payment", "Expected"]} rows={data.map((d) => { const m = f.get(d.id); return { key: d.id, cells: [<Link key="n" className="font-semibold hover:underline" href={`/admin/deals/${d.id}/`}>{d.title}</Link>, <Tag key="s" tone={d.stage}>{DEAL_STAGES[d.stage as keyof typeof DEAL_STAGES]}</Tag>, m?.transaction_value ? money(m.transaction_value, m.currency) : "", m?.commission ? money(m.commission, m.currency) : "", m ? <Tag key="p" tone={m.payment_status}>{PAYMENT[m.payment_status as keyof typeof PAYMENT]}</Tag> : "", d.completed_on || d.expected_completion ? date(d.completed_on ?? d.expected_completion) : ""] }; })} />}</>;
}

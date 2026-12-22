import type { Metadata } from "next";
import Link from "next/link";
import { ActButton } from "@/components/admin/act-button";
import { FormDialog } from "@/components/admin/record-form";
import { Card, Empty, Filters, Head, opts, Pick, Search, Table, Tag } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { deleteCategory, saveCategory } from "@/lib/admin/content";
import { oneSite } from "@/lib/admin/one-site";
import { requireStaff } from "@/lib/admin/session";
import { date } from "@/lib/format";
export const metadata: Metadata = { title: "Guides" };
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams, s = await requireStaff(), site = oneSite(s).id; let r = s.db.from("guides").select("id,title,status,category_id,requires_review,review_status,updated_at").in("site_id", s.siteIds); const t = (q.q ?? "").replace(/[%_,()*\\"]/g, " ").trim(); if (t) r = r.ilike("title", `%${t}%`); if (q.status) r = r.eq("status", q.status); if (q.category) r = r.eq("category_id", q.category);
  const [{ data }, { data: cats }] = await Promise.all([r.order("updated_at", { ascending: false }).limit(500), s.db.from("guide_categories").select("id,name").in("site_id", s.siteIds).order("sort")]);
  return <><Head title="Guides"><Button size="sm" asChild><Link href="/admin/guides/new/">Write a guide</Link></Button></Head><Filters action="/admin/guides/"><Search value={q.q} placeholder="Title" /><Pick name="status" label="Status" value={q.status} options={{ published: "Published", draft: "Draft" }} /><Pick name="category" label="Category" value={q.category} options={opts(cats)} /></Filters>
    {!data?.length ? <div className="card"><Empty>{t || q.status || q.category ? "Nothing matches these filters." : "No guides yet."}</Empty></div> : <Table label="Guides" head={["Guide", "Category", "Status", "Review", "Changed"]} rows={data.map((g) => ({ key: g.id, cells: [<Link key="n" className="font-semibold hover:underline" href={`/admin/guides/${g.id}/`}>{g.title}</Link>, cats?.find((c) => c.id === g.category_id)?.name ?? "", <Tag key="s" tone={g.status}>{g.status === "published" ? "Published" : "Draft"}</Tag>, g.requires_review ? (g.review_status === "approved" ? "Approved" : "Needs legal review") : "", date(g.updated_at)] }))} />}
    <Card className="mt-6 max-w-xl" title="Categories" action={<FormDialog title="Add a category" button="Add" size="xs" variant="outline" action={saveCategory.bind(null, site, null)} fields={[{ k: "name", label: "Name", required: true, wide: true }]} />}><ul className="divide-y divide-line">{(cats ?? []).map((c) => <li key={c.id} className="flex items-center justify-between gap-2 py-1.5">{c.name}<span className="flex gap-2"><FormDialog title="Rename category" button="Rename" size="xs" variant="subtle" value={c} action={saveCategory.bind(null, site, c.id)} fields={[{ k: "name", label: "Name", required: true, wide: true }]} /><ActButton variant="danger" action={deleteCategory.bind(null, site, c.id)} confirm={{ title: `Delete “${c.name}”?`, text: "A category that guides still use can't be deleted.", action: "Delete category" }}>Delete</ActButton></span></li>)}</ul></Card></>;
}

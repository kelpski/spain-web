import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActButton } from "@/components/admin/act-button";
import { PageEditor } from "@/components/admin/doc-editor";
import { Card } from "@/components/admin/ui";
import { restoreRevision, unpublishPage } from "@/lib/admin/content";
import { oneSite } from "@/lib/admin/one-site";
import { requireStaff } from "@/lib/admin/session";
import { LEGAL, schemasFor, withDefaults } from "@/lib/content-schema";
import { dateTime } from "@/lib/format";
export const metadata: Metadata = { title: "Edit page" };
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params, s = await requireStaff(), site = oneSite(s).id; if (!Object.hasOwn(schemasFor(site), slug)) notFound();
  const { data: p } = await s.db.from("pages").select("*").eq("site_id", site).eq("slug", slug).maybeSingle(), { data: old } = p ? await s.db.from("content_revisions").select("id,created_at").eq("entity_id", p.id).order("created_at", { ascending: false }).limit(20) : { data: [] };
  return <PageEditor key={`${site}-${p?.updated_at}`} slug={slug} site={site} value={withDefaults(slug, p?.draft_content ?? p?.content, site)} seo={p?.seo ?? {}} hasDraft={!!p?.draft_content} published={p?.status === "published"}>
    {!!old?.length && <Card title="Earlier versions"><ul className="divide-y divide-line">{old.map((r) => <li key={r.id} className="flex items-center justify-between gap-3 py-2">Replaced {dateTime(r.created_at)}<ActButton action={restoreRevision.bind(null, site, slug, r.id)} confirm={{ title: "Load this version?", text: "It replaces the current draft. The live page doesn't change until you publish.", action: "Load as draft" }}>Load as draft</ActButton></li>)}</ul></Card>}
    {LEGAL.includes(slug) && p?.status === "published" && <ActButton variant="danger" size="sm" action={unpublishPage.bind(null, site, slug)} confirm={{ title: "Take this page offline?", text: "Its link disappears from the footer and the forms.", action: "Take offline" }}>Take offline</ActButton>}</PageEditor>;
}

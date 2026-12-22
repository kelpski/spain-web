import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecordEditor } from "@/components/admin/doc-editor";
import { opts } from "@/components/admin/ui";
import { oneSite } from "@/lib/admin/one-site";
import { requireStaff } from "@/lib/admin/session";
export const metadata: Metadata = { title: "Guide" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, s = await requireStaff(); if (id !== "new" && !/^[0-9a-f-]{36}$/.test(id)) notFound(); const row = id === "new" ? null : (await s.db.from("guides").select("*").eq("id", id).maybeSingle()).data; if (id !== "new" && !row) notFound();
  const site = row?.site_id ?? oneSite(s).id, [regions, cats] = await Promise.all([s.db.from("regions").select("id,name").eq("site_id", site).order("sort"), s.db.from("guide_categories").select("id,name").eq("site_id", site).order("sort")]);
  return <RecordEditor key={id} kind="guide" id={row?.id ?? null} site={site} regions={opts(regions.data)} categories={opts(cats.data)} preview={row ? `/en/blog/${row.slug}/` : undefined} value={row ?? {}} />;
}

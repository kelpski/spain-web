import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RecordEditor } from "@/components/admin/doc-editor";
import { opts } from "@/components/admin/ui";
import { oneSite } from "@/lib/admin/one-site";
import { requireStaff } from "@/lib/admin/session";
export const metadata: Metadata = { title: "Region or area" };
export default async function Page({ params, searchParams }: { params: Promise<{ kind: string; id: string }>; searchParams: Promise<{ region?: string }> }) {
  const { kind, id } = await params, s = await requireStaff(); if ((kind !== "region" && kind !== "area") || (id !== "new" && !/^[0-9a-f-]{36}$/.test(id))) notFound();
  const row = id === "new" ? null : (await s.db.from(kind === "region" ? "regions" : "areas").select("*").eq("id", id).maybeSingle()).data; if (id !== "new" && !row) notFound();
  const site = row?.site_id ?? oneSite(s).id, { data: regions } = await s.db.from("regions").select("id,name,slug").eq("site_id", site).order("sort"), parent = regions?.find((r) => r.id === row?.region_id);
  const wanted = (await searchParams).region; if (kind === "region" && id === "new" && site === "italy") notFound(); // its twenty regions exist already
  return <RecordEditor key={id} kind={kind} id={row?.id ?? null} site={site} regions={opts(regions)} preview={row ? (kind === "region" ? `/en/${row.slug}/` : `/en/${parent?.slug}/${row.slug}/`) : undefined} value={row ?? { region_id: regions?.find((r) => r.id === wanted)?.id ?? (regions?.length === 1 ? regions[0].id : "") }} />;
}

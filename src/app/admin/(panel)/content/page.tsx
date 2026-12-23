import type { Metadata } from "next";
import Link from "next/link";
import { Head, Table, Tag } from "@/components/admin/ui";
import { oneSite } from "@/lib/admin/one-site";
import { requireStaff } from "@/lib/admin/session";
import { LEGAL, schemasFor } from "@/lib/content-schema";
import { date } from "@/lib/format";
export const metadata: Metadata = { title: "Website content" };
export default async function Page() {
  const s = await requireStaff(), site = oneSite(s), { data } = await s.db.from("pages").select("slug,status,updated_at,draft_content").eq("site_id", site.id), by = new Map((data ?? []).map((p) => [p.slug, p]));
  const row = (slug: string) => { const p = by.get(slug), d = schemasFor(site.id)[slug]; return { key: slug, cells: [<Link key="n" className="font-semibold hover:underline" href={`/admin/content/${slug}/`}>{d.title}</Link>, <span key="s" className="flex gap-1.5"><Tag tone={p?.status ?? "draft"}>{p?.status === "published" ? "Published" : "Not published"}</Tag>{p?.draft_content && <Tag tone="reserved">Draft waiting</Tag>}</span>, p ? date(p.updated_at) : ""] }; };
  return <><Head title="Website content" note={s.sites.length > 1 ? `${site.name}. Change the website in the menu.` : undefined} /><div className="space-y-6"><section><h2 className="mb-2 text-lg font-bold">Pages</h2><Table label="Pages" head={["Page", "Status", "Changed"]} rows={Object.keys(schemasFor(site.id)).filter((k) => !LEGAL.includes(k)).map(row)} /></section>
    <section><h2 className="mb-1 text-lg font-bold">Legal pages</h2><p className="mb-2 text-muted">These stay off the website until approved text is pasted in and published.</p><Table label="Legal pages" head={["Page", "Status", "Changed"]} rows={LEGAL.map(row)} /></section>
    <section><h2 className="mb-2 text-lg font-bold">Shared parts</h2><Table label="Shared parts" head={["Part", "Where it appears"]} rows={[{ key: "q", cells: [<Link key="n" className="font-semibold hover:underline" href="/admin/content/questions/">Frequently asked questions</Link>, "How it works and region pages"] }, { key: "l", cells: [<Link key="n" className="font-semibold hover:underline" href="/admin/content/lifestyles/">Lifestyle collections</Link>, "Homepage, region pages and search"] }]} /></section></div></>;
}

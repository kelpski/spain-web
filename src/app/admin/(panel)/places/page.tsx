import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Head, Table, Tag } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { requireStaff } from "@/lib/admin/session";
export const metadata: Metadata = { title: "Regions and areas" };
export default async function Page() {
  const s = await requireStaff(), [r, a] = await Promise.all([s.db.from("regions").select("id,name,status,site_id").in("site_id", s.siteIds).order("sort"), s.db.from("areas").select("id,name,status,region_id,summary,site_id").in("site_id", s.siteIds).order("sort")]), regions = r.data ?? [], areas = a.data ?? [];
  return <><Head title="Regions and areas" note="An area page appears in menus once it is published."><Button size="sm" variant="subtle" asChild><Link href="/admin/places/region/new/">Add region</Link></Button><Button size="sm" asChild><Link href="/admin/places/area/new/">Add area</Link></Button></Head>
    {!regions.length ? <div className="card"><Empty>No regions yet. Add the first region, then its areas.</Empty></div> : <div className="space-y-6">{regions.map((g) => { const l = areas.filter((x) => x.region_id === g.id); return <section key={g.id}><h2 className="mb-2 flex items-center gap-2 text-lg font-bold"><Link className="hover:underline" href={`/admin/places/region/${g.id}/`}>{g.name}</Link><Tag tone={g.status}>{g.status === "published" ? "Published" : "Draft"}</Tag></h2>{l.length ? <Table label={`Areas of ${g.name}`} head={["Area", "Summary", "Status"]} rows={l.map((x) => ({ key: x.id, cells: [<Link key="n" className="font-semibold hover:underline" href={`/admin/places/area/${x.id}/`}>{x.name}</Link>, <span key="s" className="text-muted">{x.summary}</span>, <Tag key="t" tone={x.status}>{x.status === "published" ? "Published" : "Draft"}</Tag>] }))} /> : <p className="text-muted">No areas in this region yet.</p>}</section>; })}</div>}</>;
}

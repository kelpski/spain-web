import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Head, Table, Tag } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { ItalyPlaces } from "@/components/admin/italy-places";
import { requireStaff, type Staff } from "@/lib/admin/session";
import { COUNTRY } from "@/lib/geo/italy";
import { regionShapes } from "@/lib/geo/italy-shapes";
export const metadata: Metadata = { title: "Regions and areas" };
/** Italy's twenty regions are always there; staff switch them on where they have homes. */
async function Italy({ s }: { s: Staff }) {
  const [r, a, p] = await Promise.all([s.db.from("regions").select("id,name,status,istat_code").eq("site_id", "italy").not("istat_code", "is", null).order("sort"), s.db.from("areas").select("id,name,status,region_id,municipality_codes").eq("site_id", "italy").order("sort"), s.db.from("properties").select("region_id,area_id").eq("site_id", "italy").in("status", ["available", "reserved"]).is("deleted_at", null).limit(1000)]), homes = p.data ?? [], shapes = regionShapes();
  return <ItalyPlaces box={COUNTRY.join(" ")} regions={(r.data ?? []).map((x) => ({ id: x.id, name: x.name, on: x.status === "published", code: x.istat_code, d: shapes[x.istat_code]?.d ?? "", homes: homes.filter((h) => h.region_id === x.id).length, areas: (a.data ?? []).filter((y) => y.region_id === x.id).map((y) => ({ id: y.id, name: y.name, status: y.status, towns: y.municipality_codes.length, homes: homes.filter((h) => h.area_id === y.id).length })) }))} />;
}
export default async function Page() {
  const s = await requireStaff();
  if (s.siteIds.length === 1 && s.siteIds[0] === "italy") return <><Head title="Regions and areas" note="Switch on the regions where you have homes. The website's map, menus and search follow at once." /><Italy s={s} /></>;
  const other = s.siteIds.filter((x) => x !== "italy"), italy = other.length < s.siteIds.length, [r, a] = await Promise.all([s.db.from("regions").select("id,name,status,site_id").in("site_id", other).order("sort"), s.db.from("areas").select("id,name,status,region_id,summary,site_id").in("site_id", other).order("sort")]), regions = r.data ?? [], areas = a.data ?? [];
  return <><Head title="Regions and areas" note="An area page appears in menus once it is published."><Button size="sm" variant="subtle" asChild><Link href="/admin/places/region/new/">Add region</Link></Button><Button size="sm" asChild><Link href="/admin/places/area/new/">Add area</Link></Button></Head>
    {!regions.length ? <div className="card"><Empty>No regions yet. Add the first region, then its areas.</Empty></div> : <div className="space-y-6">{regions.map((g) => { const l = areas.filter((x) => x.region_id === g.id); return <section key={g.id}><h2 className="mb-2 flex items-center gap-2 text-lg font-bold"><Link className="hover:underline" href={`/admin/places/region/${g.id}/`}>{g.name}</Link><Tag tone={g.status}>{g.status === "published" ? "Published" : "Draft"}</Tag></h2>{l.length ? <Table label={`Areas of ${g.name}`} head={["Area", "Summary", "Status"]} rows={l.map((x) => ({ key: x.id, cells: [<Link key="n" className="font-semibold hover:underline" href={`/admin/places/area/${x.id}/`}>{x.name}</Link>, <span key="s" className="text-muted">{x.summary}</span>, <Tag key="t" tone={x.status}>{x.status === "published" ? "Published" : "Draft"}</Tag>] }))} /> : <p className="text-muted">No areas in this region yet.</p>}</section>; })}</div>}{italy && <section className="mt-10"><h2 className="mb-3 text-xl font-bold">Italy</h2><Italy s={s} /></section>}</>;
}

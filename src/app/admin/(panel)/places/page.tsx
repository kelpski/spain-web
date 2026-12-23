import type { Metadata } from "next";
import { Head } from "@/components/admin/ui";
import { PlacesMap } from "@/components/admin/places-map";
import { requireStaff, type Staff } from "@/lib/admin/session";
import { country } from "@/lib/geo/country";
import { regionShapes } from "@/lib/geo/shapes";
export const metadata: Metadata = { title: "Regions and areas" };
/** Every region of a country is always there; staff switch them on where they have homes. */
async function Places({ s, site }: { s: Staff; site: string }) {
  const [r, a, p] = await Promise.all([s.db.from("regions").select("id,name,status,istat_code").eq("site_id", site).not("istat_code", "is", null).order("sort"), s.db.from("areas").select("id,name,status,region_id,municipality_codes").eq("site_id", site).order("sort"), s.db.from("properties").select("region_id,area_id").eq("site_id", site).in("status", ["available", "reserved"]).is("deleted_at", null).limit(1000)]), homes = p.data ?? [], shapes = regionShapes(site);
  return <PlacesMap box={country(site).box.join(" ")} quick={site === "italy" ? "Create one area per province" : "Create areas to start from"} regions={(r.data ?? []).map((x) => ({ id: x.id, name: x.name, on: x.status === "published", code: x.istat_code, d: shapes[x.istat_code]?.d ?? "", homes: homes.filter((h) => h.region_id === x.id).length, areas: (a.data ?? []).filter((y) => y.region_id === x.id).map((y) => ({ id: y.id, name: y.name, status: y.status, towns: y.municipality_codes.length, homes: homes.filter((h) => h.area_id === y.id).length })) }))} />;
}
export default async function Page() {
  const s = await requireStaff(), many = s.siteIds.length > 1;
  return <><Head title="Regions and areas" note="Switch on the regions where you have homes. The website's map, menus and search follow at once." />{s.siteIds.map((site) => <section key={site} className="mb-12 last:mb-0" aria-label={many ? country(site).name : undefined}>{many && <h2 className="mb-3 text-xl font-bold">{country(site).name}</h2>}<Places s={s} site={site} /></section>)}</>;
}

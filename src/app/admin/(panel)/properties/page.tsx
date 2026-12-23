import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { LayoutGrid, Star, Table2 } from "lucide-react";
import { NewProperty } from "@/components/admin/new-property";
import { PropertyMenu } from "@/components/admin/property-actions";
import { Empty, Filters, Head, Pager, Pick, Search, Table, opts, Tag } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { requireStaff } from "@/lib/admin/session";
import { cn } from "@/lib/cn";
import { mediaUrl } from "@/lib/env";
import { date, money } from "@/lib/format";
import { ALL_TYPES, STATUSES, vocabulary } from "@/lib/options";
import type { Property } from "@/lib/types";
export const metadata: Metadata = { title: "Properties" };
const SIZE = 25;
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const q = await searchParams, s = await requireStaff(), page = Math.max(1, Number(q.page) || 1), bin = q.bin === "1", grid = q.view === "cards";
  const [{ data: areas }, { data: agencies }] = await Promise.all([s.db.from("areas").select("id,name,site_id").in("site_id", s.siteIds).order("name"), s.db.rpc("agency_options")]);
  let r = s.db.from("properties").select("*", { count: "exact" }).in("site_id", s.siteIds);
  r = bin ? r.not("deleted_at", "is", null) : r.is("deleted_at", null);
  const t = (q.q ?? "").replace(/[%_,()*\\"]/g, " ").trim(); if (t) r = r.or(`title.ilike.%${t}%,reference.ilike.%${t}%`);
  if (q.status) r = r.eq("status", q.status); if (q.type) r = r.eq("type", q.type); if (q.area) r = r.eq("area_id", q.area); if (q.featured) r = r.eq("is_featured", true);
  if (q.agency) { const { data } = await s.db.from("property_private").select("property_id").eq("agency_id", q.agency).limit(500); r = r.in("id", data?.length ? data.map((x) => x.property_id) : ["00000000-0000-0000-0000-000000000000"]); }
  const { data, count } = await r.order("updated_at", { ascending: false }).range((page - 1) * SIZE, page * SIZE - 1), list = (data ?? []) as Property[], total = count ?? 0;
  const link = (o: Record<string, string | undefined>) => { const u = new URLSearchParams(); for (const [k, x] of Object.entries({ ...q, ...o })) if (x) u.set(k, x); const z = u.toString(); return `/admin/properties/${z ? `?${z}` : ""}`; };
  const area = (id: string | null) => areas?.find((a) => a.id === id)?.name ?? "", price = (p: Property) => p.price_on_request ? "On request" : p.price ? money(p.price, p.currency) : "No price";
  const thumb = (p: Property, c: string, sizes: string) => <span className={cn("relative block shrink-0 overflow-hidden rounded-lg bg-pale", c)}>{p.cover && <Image src={mediaUrl(p.cover.path)} alt="" fill sizes={sizes} className="object-cover" />}</span>;
  const many = s.siteIds.length > 1, where = (p: Property) => [area(p.area_id), many && s.sites.find((x) => x.id === p.site_id)?.country].filter(Boolean).join(", ");
  const filtered = !!(t || q.status || q.type || q.area || q.agency || q.featured), star = <Star size={14} className="inline fill-accent text-ink" aria-label="Featured" />;
  return <>
    <Head title={bin ? "Recycle bin" : "Properties"} back={bin ? { href: "/admin/properties/", label: "Back to properties" } : undefined} note={bin ? "Deleted for good 30 days after you delete them." : `${total} ${total === 1 ? "property" : "properties"}`}>
      {!bin && <><div className="flex rounded-brand border border-line bg-white p-0.5">{([["", "Table", Table2], ["cards", "Cards", LayoutGrid]] as const).map(([v, l, I]) => <Link key={l} href={link({ view: v || undefined })} aria-label={l} aria-current={(q.view ?? "") === v || undefined} className={cn("grid h-9 w-10 place-items-center rounded-lg max-md:h-10", (q.view ?? "") === v && "bg-pale text-primary")}><I size={18} /></Link>)}</div><Button size="sm" variant="subtle" asChild><Link href="/admin/properties/?bin=1">Recycle bin</Link></Button><Button size="sm" variant="subtle" asChild><Link href="/admin/properties/import/">Import</Link></Button><NewProperty sites={s.sites} site={s.site} /></>}
    </Head>
    {!bin && <Filters action="/admin/properties/">{q.view && <input type="hidden" name="view" value={q.view} />}<Search value={q.q} placeholder="Title or reference" /><Pick name="status" label="Status" value={q.status} options={STATUSES} /><Pick name="type" label="Type" value={q.type} options={s.siteIds.length === 1 ? vocabulary(s.siteIds[0]).types : ALL_TYPES} /><Pick name="area" label="Area" value={q.area} options={opts(areas)} /><Pick name="agency" label="Agency" value={q.agency} options={opts(((agencies ?? []) as { id: string; name: string; site_id: string }[]).filter((a) => (s.siteIds as string[]).includes(a.site_id)))} /></Filters>}
    {!list.length ? <div className="card"><Empty>{bin ? "The recycle bin is empty." : filtered ? "Nothing matches these filters." : "No properties yet. Add the first one, or import a list from a spreadsheet."}</Empty></div> :
      grid && !bin ? <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map((p) => <li key={p.id} className="card relative p-3">{thumb(p, "aspect-[4/3] w-full", "360px")}<div className="mt-3 flex items-start justify-between gap-2"><div className="min-w-0"><Link href={`/admin/properties/${p.id}/`} className="font-semibold after:absolute after:inset-0 hover:underline">{p.title || "Untitled"}</Link> {p.is_featured && star}<p className="text-sm text-muted">{p.reference}{where(p) && `, ${where(p)}`}</p><p className="mt-1 font-semibold">{price(p)}</p></div><Tag tone={p.status}>{STATUSES[p.status]}</Tag></div></li>)}</ul> :
        <Table label="Properties" head={["Property", "Status", "Area", "Price", bin ? "Deleted" : "Changed", ""]} rows={list.map((p) => ({ key: p.id, cells: [
          <span key="p" className="flex items-center gap-3">{thumb(p, "h-12 w-16", "64px")}<span className="min-w-0"><Link href={`/admin/properties/${p.id}/`} className="font-semibold hover:underline">{p.title || "Untitled"}</Link> {p.is_featured && star}<span className="block text-sm text-muted">{p.reference}</span></span></span>,
          <Tag key="s" tone={p.status}>{STATUSES[p.status]}</Tag>, where(p), <span key="m" className="whitespace-nowrap">{price(p)}</span>, <span key="d" className="whitespace-nowrap">{date(bin ? p.deleted_at! : p.updated_at, { day: "numeric", month: "short" })}</span>, <PropertyMenu key="a" p={p} owner={s.isOwner} />] }))} />}
    <Pager page={page} total={total} size={SIZE} href={(n) => link({ page: String(n) })} />
  </>;
}

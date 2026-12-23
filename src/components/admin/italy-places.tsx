"use client";
import Link from "next/link";
import { useState } from "react";
import { Star } from "lucide-react";
import { Button } from "../ui/button";
import { ActButton } from "./act-button";
import { useAct } from "./kit";
import { Card, Tag } from "./ui";
import { areasFromProvinces, putFirst, switchRegion } from "@/lib/admin/places";

type Row = { id: string; name: string; on: boolean; code: string; d: string; homes: number; areas: { id: string; name: string; status: string; towns: number; homes: number }[] };
/** One screen that answers “where do we have homes?”. The first region in the list opens the homepage. */
export function ItalyPlaces({ regions, box }: { regions: Row[]; box: string }) {
  const { run, busy } = useAct(), live = regions.filter((r) => r.on), rest = regions.filter((r) => !r.on).sort((a, b) => a.name.localeCompare(b.name)), [over, setOver] = useState("");
  const flip = (r: Row) => run(() => switchRegion(r.id, !r.on));
  const Switch = ({ r }: { r: Row }) => <button type="button" role="switch" aria-checked={r.on} aria-label={`Homes available in ${r.name}`} disabled={busy} onClick={() => flip(r)} className="group inline-flex min-h-10 items-center gap-2.5 font-semibold disabled:opacity-60"><span aria-hidden className="relative h-6 w-11 rounded-full bg-line transition-colors after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-white after:transition-transform group-aria-checked:bg-primary group-aria-checked:after:translate-x-5" /><span className="text-sm">{r.on ? "On the map" : "Off"}</span></button>;
  return (
    <div className="grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <Card title="Where we have homes" className="h-fit lg:sticky lg:top-6"><svg viewBox={box} className="w-full" aria-hidden onMouseLeave={() => setOver("")}>{regions.map((r) => <path key={r.id} d={r.d} onMouseEnter={() => setOver(r.name)} onClick={() => !busy && flip(r)} className={r.on ? "cursor-pointer fill-primary" : "cursor-pointer fill-line hover:fill-accent"} stroke="#fff" strokeWidth={1} vectorEffect="non-scaling-stroke" />)}</svg><p className="mt-2 min-h-6 text-sm text-muted">{over || "Click a region to switch it on or off."}</p></Card>
      <div className="space-y-5">
        {live.length === 0 && <Card title="No region is on the map yet"><p className="text-muted">Switch on the first region where you have homes.</p></Card>}
        {live.map((r, i) => (
          <Card key={r.id} title={<span className="flex flex-wrap items-center gap-2"><Link className="hover:underline" href={`/admin/places/region/${r.id}/`}>{r.name}</Link>{i === 0 && <Tag tone="reserved">Main region</Tag>}</span>} action={<Switch r={r} />}>
            <p className="mb-3 text-muted">{r.homes} {r.homes === 1 ? "home" : "homes"} for sale.{i === 0 && " The homepage opens here."}</p>
            {r.areas.length > 0 && <ul className="mb-4 divide-y divide-line border-y border-line">{r.areas.map((a) => <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-4 py-2"><Link className="font-semibold hover:underline" href={`/admin/places/area/${a.id}/`}>{a.name}</Link><span className="flex items-center gap-3 text-sm text-muted">{a.homes} {a.homes === 1 ? "home" : "homes"}, {a.towns ? `${a.towns} ${a.towns === 1 ? "town" : "towns"}` : "not drawn"}<Tag tone={a.status}>{a.status === "published" ? "Published" : "Draft"}</Tag></span></li>)}</ul>}
            <div className="flex flex-wrap gap-2"><Button size="xs" variant="subtle" asChild><Link href={`/admin/places/area/new/?region=${r.id}`}>Add an area</Link></Button>{r.areas.length === 0 && <ActButton action={areasFromProvinces.bind(null, r.id)}>Create one area per province</ActButton>}<Button size="xs" variant="subtle" asChild><Link href={`/admin/places/region/${r.id}/`}>Text and photographs</Link></Button>{i > 0 && <ActButton action={putFirst.bind(null, r.id)}><Star size={15} aria-hidden />Make this the main region</ActButton>}</div>
          </Card>))}
        {rest.length > 0 && <Card title="Other regions"><ul className="grid gap-x-8 sm:grid-cols-2">{rest.map((r) => <li key={r.id} className="flex items-center justify-between gap-3 border-b border-line"><Link className="font-semibold hover:underline" href={`/admin/places/region/${r.id}/`}>{r.name}</Link><Switch r={r} /></li>)}</ul></Card>}
      </div>
    </div>
  );
}

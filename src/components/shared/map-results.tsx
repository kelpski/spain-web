"use client";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import { List, Map as MapIcon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Photo } from "@/components/shared/photo";
import { saveConsent, useConsent } from "@/components/shared/consent";
import { useSay } from "@/components/shared/words";
import { cn } from "@/lib/cn";
import { MAP_STYLE_URL } from "@/lib/env";
import { area as m2, money } from "@/lib/format";
import type { Say } from "@/lib/i18n/say";
import type { Property } from "@/lib/types";

const Loading = () => <div className="grid size-full place-items-center bg-pale text-muted">{useSay()("Loading the map…")}</div>;
const MapView = dynamic(() => import("@/components/shared/map-view"), { ssr: false, loading: () => <Loading /> });
/** The card is drawn by the brand, so each website keeps its own look. */
type Item = Property & { place: string; lat: number; lng: number; card: ReactNode };
const short = (p: Property, _: Say) => (p.price ? (p.price >= 1e6 ? `€${(p.price / 1e6).toFixed(p.price % 1e6 ? (p.price % 1e5 ? 2 : 1) : 0)}M` : money(p.price, p.currency, _.lang)) : _("On request"));

export function MapResults({ items, lang, site = "spain" }: { items: Item[]; lang: string; site?: string }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [hover, setHover] = useState<string | null>(null);
  const [list, setList] = useState(false);
  const refs = useRef<Record<string, HTMLLIElement | null>>({});
  const consent = useConsent(), _ = useSay();
  const select = (ids: string[]) => { setChosen(ids); refs.current[ids[0]]?.scrollIntoView({ block: "nearest", behavior: "smooth" }); };
  const preview = items.filter((i) => chosen.includes(i.id));
  return (
    <div className="relative lg:grid lg:h-[max(34rem,calc(100dvh-21rem))] lg:grid-cols-[minmax(22rem,28rem)_1fr]">
      <ul className={cn("space-y-8 px-5 py-6 lg:block lg:overflow-y-auto lg:border-r lg:border-line", !list && "max-lg:hidden")} aria-label={_("Homes on the map")}>
        {items.map((p) => <li key={p.id} ref={(el) => { refs.current[p.id] = el; }} onMouseEnter={() => setHover(p.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(p.id)} className={cn("rounded-brand", chosen.includes(p.id) && "outline-3 outline-offset-8 outline-pale")}>{p.card}</li>)}
      </ul>
      <div className={cn("relative h-[max(26rem,calc(100dvh-20rem))] lg:h-auto", list && "max-lg:hidden")}>
        <MapView site={site} pins={items.map((p) => ({ id: p.id, lat: p.lat, lng: p.lng, label: short(p, _) }))} active={hover ?? chosen[0]} onSelect={select} tiles={!!consent?.embeds} className="absolute inset-0" />
        {MAP_STYLE_URL && consent !== undefined && !consent?.embeds && <button type="button" className="absolute left-3 top-3 rounded-brand border border-line bg-white px-3 py-2 text-left text-sm" onClick={() => saveConsent(!!consent?.analytics, true)}><strong className="text-primary">{_("Show streets and towns")}</strong><br />{_("Loads map images from another company")}</button>}
        {preview.length > 0 && (
          <div className="fade-in absolute inset-x-3 bottom-4 z-10 max-h-[60%] overflow-y-auto rounded-brand border border-line bg-white p-2 pl-3 shadow-[0_4px_24px_rgb(31_34_62/.12)] sm:right-auto sm:w-96">
            <div className="flex items-center justify-between"><p className="font-semibold">{preview.length > 1 ? _("{n} homes here", { n: preview.length }) : preview[0].place}</p><button type="button" className="grid size-11 place-items-center rounded-brand hover:bg-pale" aria-label={_("Close")} onClick={() => setChosen([])}><X size={18} /></button></div>
            <ul className="divide-y divide-line">{preview.map((p) => (
              <li key={p.id} className="group relative flex gap-3 py-2.5 pr-2"><div className="relative h-20 w-28 shrink-0 overflow-hidden"><Photo img={p.cover} alt="" sizes="112px" /></div>
                <div className="min-w-0"><p className="font-bold text-primary">{p.price ? money(p.price, p.currency, _.lang) : _("Price on request")}</p><Link href={`/${lang}/properties/${p.slug}/`} className="block font-semibold leading-snug underline-offset-4 after:absolute after:inset-0 group-hover:underline">{p.title}</Link><p className="mt-0.5 text-sm text-muted">{[p.bedrooms != null && _("{n} bed", { n: p.bedrooms }), p.living_area && m2(p.living_area, _.lang)].filter(Boolean).join(", ")}</p></div></li>))}</ul>
          </div>)}
      </div>
      <Button className={cn("sticky bottom-5 left-1/2 z-10 -translate-x-1/2 max-lg:-mt-16 max-lg:mb-4 lg:hidden", !list && preview.length > 0 && "hidden")} onClick={() => setList(!list)}>{list ? <><MapIcon size={18} aria-hidden />{_("Show map")}</> : <><List size={18} aria-hidden />{_("Show list")}</>}</Button>
    </div>
  );
}

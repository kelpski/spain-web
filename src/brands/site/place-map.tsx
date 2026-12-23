"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { useSay } from "@/components/shared/words";
import { CountryMap } from "./country-map";
import type { MapData } from "./map-data";

/** The map as a way in: touching a place opens its page. `open` fixes it to one region, otherwise it starts with the country. */
export function PlaceMap({ data, lang, open = "", area = "", className }: { data: MapData; lang: string; open?: string; area?: string; className?: string }) {
  const _ = useSay(), router = useRouter(), [zoom, setZoom] = useState(open), [quiet, setQuiet] = useState("");
  const region = zoom || data.regions[0]?.slug || "";
  return (
    <div className={className}>
      <CountryMap data={data} zoom={zoom} region={region} area={area} onRegion={(s) => { setQuiet(""); if (data.regions.find((r) => r.slug === s)?.areas.length) setZoom(s); else router.push(`/${lang}/${s}/`); }} onArea={(s) => router.push(`/${lang}/${region}/${s}/`)} onQuiet={setQuiet} />
      {!open && <div className="mt-2 min-h-11" aria-live="polite">{quiet ? <p className="text-[15px] text-muted">{_("{place}: no homes yet", { place: _(quiet) })}. <Link className="link" href={`/${lang}/contact-us/`}>{_("Tell us if you're looking there")}</Link></p> : zoom && <button type="button" className="link min-h-11 text-[15px]" onClick={() => setZoom("")}>{_(`Back to all of ${data.name}`)}</button>}</div>}
    </div>
  );
}

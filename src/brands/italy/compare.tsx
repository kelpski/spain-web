"use client";
import Link from "next/link";
import { useState } from "react";
import { useSay } from "@/components/shared/words";
import { Photo } from "@/components/shared/photo";
import { COMPARE } from "@/lib/content-schema-italy";
import type { Img } from "@/lib/types";

export type Compared = { slug: string; href: string; name: string; hero: Img | null; count: number; lines: Record<string, string> };
/** Two areas side by side. Two also fit on a phone; nine columns would not. */
export function Compare({ areas }: { areas: Compared[] }) {
  const _ = useSay(), [pair, setPair] = useState([areas[0].slug, areas[1].slug]), shown = pair.map((s) => areas.find((a) => a.slug === s)!);
  const rows = COMPARE.filter(([k]) => areas.some((a) => a.lines[k]));
  return (
    <div>
      <div className="grid grid-cols-2 gap-x-4 md:gap-x-10">
        {shown.map((a, i) => (
          <div key={i}><label className="it-head block text-[1.25rem] sm:text-[1.625rem] md:text-[2.25rem]"><span className="sr-only">{i ? _("Second area") : _("First area")}</span>
            <select className="it-choice w-full" value={a.slug} onChange={(e) => { const v = e.target.value; setPair((p) => { const next = [...p]; if (next[1 - i] === v) next[1 - i] = p[i]; next[i] = v; return next; }); }}>{areas.map((x) => <option key={x.slug} value={x.slug}>{x.name}</option>)}</select></label>
            <div className="relative mt-4 aspect-[4/3] overflow-hidden bg-pale md:aspect-[2/1]"><Photo key={a.slug} img={a.hero} sizes="50vw" /></div></div>))}
      </div>
      <dl className="mt-2" aria-live="polite">{rows.map(([k, l]) => (
        <div key={k} className="border-b border-line py-4 md:grid md:grid-cols-2 md:gap-x-10 md:py-5"><dt className="mb-1.5 text-[15px] text-muted md:col-span-2 md:mb-2">{_(l)}</dt>
          <dd className="grid grid-cols-2 gap-x-4 md:col-span-2 md:gap-x-10">{shown.map((a) => <p key={a.slug} className="font-medium leading-snug md:text-lg"><span className="sr-only">{a.name}: </span>{a.lines[k] || _("Not written yet")}</p>)}</dd></div>))}</dl>
      <div className="mt-5 grid grid-cols-2 gap-x-4 md:gap-x-10">{shown.map((a) => <p key={a.slug} className="flex flex-wrap items-center gap-x-5"><Link href={a.href} className="link inline-flex min-h-11 items-center">{_("More about this area")}<span className="sr-only">: {a.name}</span></Link>{a.count > 0 && <span className="text-muted">{_.n("{n} home for sale|{n} homes for sale", a.count)}</span>}</p>)}</div>
    </div>
  );
}

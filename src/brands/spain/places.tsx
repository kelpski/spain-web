"use client";
import Link from "next/link";
import { useState } from "react";
import { Photo } from "@/components/shared/photo";
import { cn } from "@/lib/cn";
import type { Img } from "@/lib/types";

export type PlacePanel = { slug: string; name: string; hero: Img | null; count: number; areas: { slug: string; name: string }[]; facts: { title: string; text: string }[] };

/** The three places side by side. The open one shows its areas, and its column stands out in the comparison. On a phone the comparison shows one place at a time. */
export function Places({ lang, places }: { lang: string; places: PlacePanel[] }) {
  const [active, setActive] = useState(places[0]?.slug), titles = [...new Set(places.flatMap((p) => p.facts.map((f) => f.title)))];
  const fact = (p: PlacePanel, title: string) => p.facts.find((f) => f.title === title)?.text ?? "–";
  return (
    <div>
      <div className="flex flex-col gap-3 lg:h-[30rem] lg:flex-row">
        {places.map((p) => { const on = active === p.slug; return (
          <div key={p.slug} className={cn("on-dark relative overflow-hidden rounded-brand bg-primary text-white transition-[flex-grow,height] duration-500 ease-out max-lg:w-full lg:min-w-0 lg:basis-0", on ? "h-80 lg:h-auto lg:grow-[2.6]" : "h-20 lg:h-auto lg:grow")}>
            <Photo img={p.hero} alt="" sizes="(min-width: 1024px) 60vw, 100vw" />
            <div className="absolute inset-0 bg-linear-to-t from-night/90 via-night/45 to-night/10" aria-hidden />
            <button type="button" aria-expanded={on} aria-controls={`areas-${p.slug}`} onClick={() => setActive(p.slug)} className="absolute inset-0 z-[1] text-left focus-visible:-outline-offset-4"><span className="sr-only">Show {p.name}</span></button>
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] p-5 lg:p-7">
              <h3 className="text-2xl font-bold tracking-[-0.025em] lg:text-[2rem]">{p.name}</h3>
              {on && <div id={`areas-${p.slug}`} className="fade-in pointer-events-auto mt-2"><ul className="flex flex-wrap gap-x-5">{p.areas.map((a) => <li key={a.slug}><Link href={`/${lang}/${p.slug}/${a.slug}/`} className="inline-flex min-h-10 items-center underline decoration-white/50 underline-offset-4 hover:decoration-2">{a.name}</Link></li>)}</ul>
                <Link href={`/${lang}/${p.slug}/`} className="mt-3 inline-flex min-h-11 items-center rounded-brand bg-white px-5 font-semibold text-primary transition-colors hover:bg-pale">{p.count ? `See ${p.name} and its ${p.count} ${p.count === 1 ? "home" : "homes"}` : `See ${p.name}`}</Link></div>}
            </div>
          </div>); })}
      </div>
      {titles.length > 0 && <table className="mt-8 w-full table-fixed text-left lg:mt-12">
        <caption className="sr-only">Comparison of {places.map((p) => p.name).join(", ")}</caption>
        <thead><tr className="border-b border-line"><th scope="col" className="w-2/5 py-3 pr-4 font-semibold text-muted lg:w-[16%]">At a glance</th>{places.map((p) => <th key={p.slug} scope="col" className={cn("px-3 py-3 text-lg font-bold transition-colors duration-300 lg:px-5", active === p.slug ? "text-primary lg:bg-pale" : "max-lg:hidden")}>{p.name}</th>)}</tr></thead>
        <tbody>{titles.map((x) => <tr key={x} className="border-b border-line align-top"><th scope="row" className="py-3.5 pr-4 font-normal text-muted">{x}</th>{places.map((p) => <td key={p.slug} className={cn("px-3 py-3.5 font-medium transition-colors duration-300 lg:px-5", active === p.slug ? "lg:bg-pale" : "max-lg:hidden")}>{fact(p, x)}</td>)}</tr>)}</tbody>
      </table>}
    </div>
  );
}

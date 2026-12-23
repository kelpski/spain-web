"use client";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { HOUSES } from "@/lib/content-schema-italy";
import type { Json } from "@/lib/types";

type Kind = (typeof HOUSES)[number]["key"];
const win = (x: number, y: number, w = 26, h = 38, broken = false) => <g key={`${x}-${y}`}><rect className={broken ? "d" : "w"} x={x} y={y} width={w} height={h} />{broken ? <path d={`M${x - 5} ${y + 8}l${w + 10} 7M${x - 5} ${y + 28}l${w + 10}-8`} stroke="#fff" strokeWidth="5" /> : <><path d={`M${x + w / 2} ${y}v${h}M${x} ${y + h / 2}h${w}`} /><rect className="r" x={x - w / 2 - 2} y={y} width={w / 2} height={h} /><rect className="r" x={x + w + 2} y={y} width={w / 2} height={h} /></>}</g>;
const cypress = (x: number, y: number, h: number) => <path key={x} className="r" d={`M${x} ${y}c-${h / 7}-${h * 0.35}-${h / 9}-${h * 0.75} 0-${h}c${h / 9} ${h * 0.25} ${h / 7} ${h * 0.65} 0 ${h}z`} />;
const olive = (x: number, y: number) => <g key={x}><path d={`M${x} ${y}q-4-14 2-26`} /><ellipse className="r" cx={x + 2} cy={y - 38} rx="21" ry="17" /></g>;
/** Drawn in the same line as the map. The unrestored version loses tiles, gains cracks and closes its windows. */
const DRAWINGS: Record<Kind, (old: boolean) => ReactNode> = {
  farmhouse: (o) => <><path d="M20 380H780" />{cypress(690, 380, 150)}{cypress(724, 380, 118)}{olive(66, 380)}{olive(126, 384)}<path className="s" d="M196 380V206l150-52 150 52v174z" /><path className="r" d="M178 212l168-60 168 60-8 12-160-56-160 56z" /><path className="s" d="M496 380V262h120v118z" /><path className="r" d="M486 266l74-36 74 36z" />{win(236, 234, 26, 38, o)}{win(332, 226, 26, 38, o)}{win(428, 234, 26, 38, o)}<path className="d" d="M318 380v-58q28-26 56 0v58z" />{win(238, 318, 24, 32, o)}{win(430, 318, 24, 32, o)}<path className={o ? "d" : "w"} d="M526 380v-54q30-26 60 0v54z" />{!o && <path d="M196 206l-22 0M556 326v54" />}</>,
  villa: (o) => <><path d="M20 380H780" />{cypress(96, 380, 190)}{cypress(144, 380, 190)}{cypress(664, 380, 190)}{cypress(712, 380, 190)}<path className="s" d="M190 380V170h340v210z" /><path className="r" d="M170 172l56-46h268l56 46z" /><path d="M190 280h340" />{[222, 300, 388, 466].map((x) => win(x, 200, 30, 48, o))}{win(222, 306, 30, 44, o)}{win(466, 306, 30, 44, o)}<path className="d" d="M330 380v-66q30-28 60 0v66z" /><path d="M310 380h100M302 388h116" /><path className="s" d="M548 380v-86h88v86z" /><path className="r" d="M538 296l54-28 54 28z" /><path className={o ? "d" : "w"} d="M574 380v-46h36v46z" /></>,
  apartment: (o) => <><path d="M20 380H780" /><path className="s" d="M60 380V150h150v230zM590 380V176h150v204z" /><path className="r" d="M50 152l85-34 85 34zM580 178l85-34 85 34z" /><path className="s" d="M210 380V92h380v288z" /><path className="r" d="M194 94l40-34h332l40 34z" />{[246, 336, 426, 516].map((x) => win(x, 114, 28, 44, o && x === 426))}<rect x="222" y="178" width="356" height="72" fill="#a71c22" fillOpacity=".12" stroke="#a71c22" />{[246, 336, 426, 516].map((x) => win(x, 192, 28, 44, o))}{win(246, 268, 28, 40, false)}{win(516, 268, 28, 40, false)}<path className="d" d="M366 380v-74q34-32 68 0v74z" /><path className="w" d="M242 380v-50h58v50zM500 380v-50h58v50z" /></>,
  village: (o) => <><path d="M20 380H250l40-10h470" /><path className="s" d="M150 380V178h150v202zM470 380V206h150v174z" /><path className="r" d="M138 180l87-40 87 40zM458 208l87-40 87 40z" /><path className="s" d="M300 380V108h170v272z" /><path className="r" d="M286 110l99-46 99 46z" />{win(330, 132, 28, 40, o)}{win(414, 132, 28, 40, o)}{win(330, 212, 28, 40, o)}{win(414, 212, 28, 40, o)}<path className="d" d="M328 380v-76q26-22 52 0v76z" /><path className={o ? "d" : "w"} d="M410 380v-34q22-18 44 0v34z" /><path className="w" d="M190 250h36v46h-36zM520 262h36v44h-36z" /><path d="M628 380c0-60 70-60 90-30M718 380v-30h34v30" /></>,
};
const DAMAGE: Record<Kind, string> = {
  farmhouse: "M250 178l14 12 8-10 12 14M400 172l12 16 12-6M212 300l12 18-8 14 14 20M470 250l-10 20 12 14-6 22M520 246l16 10 10-8M618 380q6-20 16-26M640 380q0-16 12-22",
  villa: "M250 148l16 14 14-10 12 14M430 142l12 16 14-8M206 270l14 24-10 18 14 22M516 190l-12 22 12 16M646 380q6-24 18-30M560 280l14 8 10-8",
  apartment: "M280 74l14 14 12-8M480 72l12 16 14-8M226 270l12 20-10 14 12 22M574 130l-12 22 12 16",
  village: "M340 88l14 12 12-10 10 14M314 270l12 18-10 16M456 180l-10 20 12 16M250 160l12 10 10-8M480 380q4-18 14-24",
};
const SPOTS: Record<Kind, Record<string, [number, number]>> = {
  farmhouse: { roof: [346, 160], walls: [290, 300], outbuilding: [560, 290], land: [96, 340] },
  villa: { roof: [360, 146], walls: [282, 300], outbuilding: [592, 310], land: [120, 300] },
  apartment: { roof: [400, 76], walls: [400, 214], outbuilding: [400, 344], land: [160, 372] },
  village: { roof: [385, 86], walls: [385, 190], outbuilding: [432, 362], land: [690, 356] },
};
/** One drawing that turns into four kinds of home. Each mark opens a note on what to look at. */
export function Houses({ copy, lang, counts }: { copy: Json; lang: string; counts: Record<string, number> }) {
  const [kind, setKind] = useState<Kind>("farmhouse"), [old, setOld] = useState(false), [point, setPoint] = useState("roof"), h = HOUSES.find((x) => x.key === kind)!, points = h.points as Record<string, string>, n = counts[h.type] ?? 0;
  return (
    <div className="mt-8 md:mt-10">
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-b border-line">
        <div role="group" aria-label="Kind of house" className="it-row -mx-5 flex gap-x-7 overflow-x-auto px-5 md:mx-0 md:px-0">{HOUSES.map((x) => <button key={x.key} type="button" aria-pressed={x.key === kind} onClick={() => setKind(x.key)} className="it-head min-h-12 shrink-0 border-b-3 border-transparent text-[1.375rem] text-muted aria-pressed:border-action aria-pressed:text-ink md:text-[1.625rem]">{x.name}</button>)}</div>
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-3 pb-1 font-medium"><input type="checkbox" role="switch" className="peer sr-only" checked={old} onChange={(e) => setOld(e.target.checked)} /><span aria-hidden className="relative h-7 w-12 rounded-full border border-field bg-white transition-colors after:absolute after:left-1 after:top-1 after:size-[1.125rem] after:rounded-full after:bg-primary after:transition-transform peer-checked:bg-primary peer-checked:after:translate-x-5 peer-checked:after:bg-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary" />Show it unrestored</label>
      </div>
      <div className="grid gap-x-16 gap-y-6 pt-6 lg:grid-cols-12">
        <div className="relative self-start lg:col-span-7"><svg viewBox="0 40 800 356" className="it-house w-full" role="img" aria-label={`Drawing of ${kind === "apartment" ? "an" : "a"} ${old ? "unrestored " : ""}${h.name.toLowerCase()}`}><g key={kind} className="fade-in">{DRAWINGS[kind](old)}{old && <path className="fade-in" d={DAMAGE[kind]} strokeWidth="2.5" />}</g></svg>
          {Object.entries(points).map(([k, l], i) => { const [x, y] = SPOTS[kind][k]; return <button key={k} type="button" aria-pressed={point === k} aria-label={`${i + 1}. ${l}`} onClick={() => setPoint(k)} style={{ left: `${x / 8}%`, top: `${((y - 40) / 356) * 100}%` }} className="group absolute grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center"><span className={cn("grid size-7 place-items-center rounded-full border-2 border-primary bg-white text-sm font-bold transition-colors group-hover:bg-pale", point === k && "border-action bg-action text-white group-hover:bg-action")}>{i + 1}</span></button>; })}</div>
        <div className="lg:col-span-5"><p className="text-[1.0625rem]"><span lang="it" className="font-semibold italic">{h.local}</span>. {copy[h.key]}</p>
          <ol className="mt-5 divide-y divide-line border-y border-line">{Object.entries(points).map(([k, l], i) => <li key={k}><button type="button" aria-expanded={point === k} onClick={() => setPoint(k)} className="flex min-h-12 w-full items-center gap-4 text-left font-semibold"><span aria-hidden className="w-4 text-muted">{i + 1}</span>{l}</button>{point === k && <p className="fade-in pb-4 pl-8 text-muted">{copy[`${h.key}_${k}`]}</p>}</li>)}</ol>
          {n > 0 && <Link href={`/${lang}/properties/?type=${h.type}`} className="link mt-4 inline-flex min-h-11 items-center">{n === 1 ? `See the one ${h.name.toLowerCase()} for sale` : `See ${n} for sale`}</Link>}</div>
      </div>
    </div>
  );
}

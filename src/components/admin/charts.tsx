"use client";
import { useState } from "react";
import { date } from "@/lib/format";
/** Enquiries over time: one series, so the title names it and no legend is needed. */
export function Columns({ days, label }: { days: { from: string; to: string; n: number }[]; label: string }) {
  const [at, setAt] = useState<number | null>(null), max = Math.max(1, ...days.map((d) => d.n)), top = max <= 4 ? max : Math.ceil(max / 4) * 4, W = 720, H = 180, w = W / days.length, bar = Math.min(24, Math.max(2, w - 2)), short = { day: "numeric", month: "short" } as const, name = (d: { from: string; to: string }) => d.from === d.to ? date(d.from, short) : `${date(d.from, short)} to ${date(d.to, short)}`, ticks = top <= 4 ? [0, top] : [0, top / 2, top];
  return <figure><div className="relative ml-7" onPointerLeave={() => setAt(null)}>
    <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="h-44 w-full" role="img" aria-label={`${label}. ${days.reduce((a, d) => a + d.n, 0)} in total, at most ${max} in one period.`}>
      {ticks.map((t) => <line key={t} x1={0} x2={W} y1={H - (t / top) * (H - 6)} y2={H - (t / top) * (H - 6)} stroke="var(--c-line)" vectorEffect="non-scaling-stroke" />)}
      {days.map((d, i) => { const h = (d.n / top) * (H - 6), x = i * w + (w - bar) / 2, r = Math.min(4, h, bar / 2); return <g key={d.from} onPointerEnter={() => setAt(i)}><rect x={i * w} y={0} width={w} height={H} fill="transparent" />{h > 0 && <path d={`M${x} ${H}V${H - h + r}Q${x} ${H - h} ${x + r} ${H - h}H${x + bar - r}Q${x + bar} ${H - h} ${x + bar} ${H - h + r}V${H}Z`} fill="var(--c-primary)" opacity={at === null || at === i ? 1 : 0.45} />}</g>; })}
    </svg>
    {ticks.map((t) => <span key={t} className="absolute -left-7 w-5 -translate-y-1/2 text-right text-sm text-muted" style={{ top: `${100 - (t / top) * 96.7}%` }}>{t}</span>)}
    {at !== null && <p className="pointer-events-none absolute top-0 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2.5 py-1 text-sm text-white" style={{ left: `${Math.min(88, Math.max(12, ((at + 0.5) / days.length) * 100))}%` }}><b>{days[at].n}</b> {name(days[at])}</p>}</div>
    <div className="ml-7 mt-1 flex justify-between text-sm text-muted"><span>{date(days[0].from, short)}</span><span>{date(days[days.length - 1].to, short)}</span></div>
    <details className="mt-2"><summary className="link inline-block cursor-pointer text-sm">Show as a table</summary><table className="mt-2 text-sm"><thead><tr><th className="pr-6 text-left">Period</th><th className="text-right">Enquiries</th></tr></thead><tbody>{days.filter((d) => d.n).map((d) => <tr key={d.from}><td className="pr-6">{name(d)}</td><td className="text-right">{d.n}</td></tr>)}</tbody></table></details></figure>;
}

"use client";
import { useEffect, useMemo, useState } from "react";
import { Button } from "../ui/button";
import { townsOf } from "@/lib/admin/places";

type Data = Awaited<ReturnType<typeof townsOf>>;
/** Staff choose towns; the website joins them into one shape. The list does everything the map does. */
export function AreaPicker({ region, area, value, onChange }: { region: string; area: string | null; value: string[]; onChange: (v: string[]) => void }) {
  const [loaded, setLoaded] = useState<{ region: string; data: Data | null } | null>(null), [q, setQ] = useState(""), [over, setOver] = useState("");
  useEffect(() => { let on = true; if (region) townsOf(region, area).then((data) => on && setLoaded({ region, data }), () => on && setLoaded({ region, data: null })); return () => { on = false; }; }, [region, area]);
  const data = loaded?.region === region ? loaded.data : undefined, on = useMemo(() => new Set(value), [value]);
  const provinces = useMemo(() => { const m = new Map<string, Data["towns"]>(); for (const t of data?.towns ?? []) m.set(t.province, [...(m.get(t.province) ?? []), t]); return [...m].sort((a, b) => a[0].localeCompare(b[0], "it")); }, [data]);
  if (!region) return <p className="text-muted">Choose the region first.</p>;
  if (data === undefined) return <p className="text-muted" role="status">Loading the map…</p>;
  if (data === null) return <p className="text-danger">The map couldn&apos;t be loaded. Reload the page to try again.</p>;
  const toggle = (c: string) => { if (!data.taken[c]) onChange(on.has(c) ? value.filter((x) => x !== c) : [...value, c]); }, word = q.trim().toLowerCase(), names = new Map(data.towns.map((t) => [t.code, t.name]));
  const [x, y, w, h] = data.box;
  return (
    <div className="space-y-4">
      <p className="text-muted">Click the towns that belong to this area. The website joins them into one shape. Grey towns already belong to another area.</p>
      <div className="grid gap-5 md:grid-cols-2">
        <div><svg viewBox={`${x} ${y} ${w} ${h}`} className="max-h-[30rem] w-full" aria-hidden onMouseLeave={() => setOver("")}>{data.towns.map((t) => <path key={t.code} d={t.d} onClick={() => toggle(t.code)} onMouseEnter={() => setOver(t.code)} className={data.taken[t.code] ? "fill-line" : on.has(t.code) ? "cursor-pointer fill-primary" : "cursor-pointer fill-pale hover:fill-accent"} stroke="#9fb0b6" strokeWidth={1} vectorEffect="non-scaling-stroke" />)}</svg>
          <p className="mt-2 min-h-6 text-sm text-muted">{over && `${names.get(over)}${data.taken[over] ? `, in ${data.taken[over]}` : ""}`}</p></div>
        <div><input type="search" className="field" aria-label="Find a town" placeholder="Find a town" value={q} onChange={(e) => setQ(e.target.value)} />
          <div className="mt-3 max-h-[26rem] space-y-1 overflow-y-auto pr-1">{provinces.map(([p, towns]) => { const list = towns.filter((t) => !word || t.name.toLowerCase().includes(word) || p.toLowerCase().includes(word)), free = towns.filter((t) => !data.taken[t.code]), all = free.length > 0 && free.every((t) => on.has(t.code)), n = towns.filter((t) => on.has(t.code)).length; if (!list.length) return null; return (
            <details key={p} open={!!word || undefined} className="border-b border-line"><summary className="flex min-h-10 cursor-pointer items-center justify-between gap-3 font-semibold">Province of {p}<span className="text-sm font-normal text-muted">{n} of {towns.length}</span></summary>
              {free.length > 0 && <Button size="xs" variant="subtle" className="mb-2" onClick={() => { const codes = new Set(free.map((t) => t.code)); onChange(all ? value.filter((c) => !codes.has(c)) : [...new Set([...value, ...codes])]); }}>{all ? "Clear the whole province" : "Choose the whole province"}</Button>}
              <ul className="pb-2">{list.map((t) => <li key={t.code}><label className="flex min-h-8 items-center gap-2.5"><input type="checkbox" className="size-4 accent-primary" checked={on.has(t.code)} disabled={!!data.taken[t.code]} onChange={() => toggle(t.code)} /><span className={data.taken[t.code] ? "text-muted" : ""}>{t.name}{data.taken[t.code] && `, in ${data.taken[t.code]}`}</span></label></li>)}</ul></details>); })}</div></div>
      </div>
      <p role="status" className="font-semibold">{value.length ? `${value.length} ${value.length === 1 ? "town" : "towns"} chosen` : "No towns chosen yet. The area can be used for homes, but it isn't on the map."}</p>
    </div>
  );
}

"use client";
import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "../ui/button";
import { useAct, useToast } from "./kit";
import { addNote, assignEnquiry, setStage } from "@/lib/admin/crm";
import { cn } from "@/lib/cn";
import { ENQUIRY_TYPES, STAGES } from "@/lib/options";

const stages = Object.entries(STAGES);
export function StageSelect({ id, stage, label }: { id: string; stage: string; label: string }) {
  const { run, busy } = useAct();
  return <select className="field w-auto" aria-label={label} value={stage} disabled={busy} onChange={(e) => { const v = e.target.value; run(() => setStage(id, v)); }}>{stages.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>;
}
export function AssignSelect({ id, value, people }: { id: string; value: string | null; people: [string, string][] }) {
  const { run, busy } = useAct();
  return <select className="field" aria-label="Assigned to" value={value ?? ""} disabled={busy} onChange={(e) => { const v = e.target.value; run(() => assignEnquiry(id, v)); }}><option value="">Nobody yet</option>{people.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>;
}
export function NoteForm({ id }: { id: string }) {
  const [t, setT] = useState(""), { run, busy } = useAct();
  return <form onSubmit={(e) => { e.preventDefault(); run(() => addNote(id, t), () => setT("")); }}><label className="block text-[15px] font-semibold">Add a note<textarea className="field mt-1.5 font-normal" rows={3} value={t} onChange={(e) => setT(e.target.value)} /></label><Button className="mt-2" size="sm" type="submit" disabled={busy || !t.trim()}>Add note</Button></form>;
}
export type BoardItem = { id: string; name: string; type: string; stage: string; about: string; when: string; due: string | null };
/** Drag a card, or use its stage menu: both do the same thing, so the board works with a keyboard and on a phone. */
export function Board({ items }: { items: BoardItem[] }) {
  // A move shows at once and stays until newer data arrives from the server; a refused move goes back.
  const [moved, setMoved] = useState<{ base: BoardItem[]; to: Record<string, string> }>({ base: items, to: {} }), [, start] = useTransition(), [over, setOver] = useState<string | null>(null), toast = useToast(), router = useRouter();
  const to = moved.base === items ? moved.to : {}, list = items.map((x) => (Object.hasOwn(to, x.id) ? { ...x, stage: to[x.id] } : x));
  const go = (id: string, stage: string) => {
    const before = list.find((x) => x.id === id)?.stage; if (!before || before === stage) return;
    const put = (s: string) => setMoved((m) => ({ base: items, to: { ...(m.base === items ? m.to : {}), [id]: s } }));
    put(stage); start(async () => { const r = await setStage(id, stage).catch(() => ({ ok: false as const, error: "No connection to the server. Nothing was changed." })); if (!r.ok) put(before); toast(r.ok ? (r.message ?? "Moved") : r.error, !r.ok); router.refresh(); });
  };
  return <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-4 md:-mx-7 md:px-7" tabIndex={0} role="region" aria-label="Enquiries by stage">{stages.map(([k, l]) => { const col = list.filter((x) => x.stage === k); return (
    <section key={k} aria-label={l} onDragOver={(e) => { e.preventDefault(); setOver(k); }} onDragLeave={() => setOver(null)} onDrop={(e) => { e.preventDefault(); setOver(null); go(e.dataTransfer.getData("text/plain"), k); }} className={cn("w-72 shrink-0 snap-start rounded-brand border border-transparent bg-line/45 p-2", over === k && "border-primary bg-pale")}>
      <h2 className="mb-2 flex justify-between px-1.5 font-semibold">{l}<span className="text-muted">{col.length}</span></h2>
      <ul className="min-h-16 space-y-2">{col.map((x) => <li key={x.id} draggable onDragStart={(e) => e.dataTransfer.setData("text/plain", x.id)} className="rounded-brand border border-line bg-white p-3 md:cursor-grab"><Link draggable={false} href={`/admin/enquiries/${x.id}/`} className="font-semibold hover:underline">{x.name}</Link><p className="text-sm text-muted">{ENQUIRY_TYPES[x.type as keyof typeof ENQUIRY_TYPES]}{x.about && `, ${x.about}`}</p><p className="mb-2 text-sm text-muted">{x.when}{x.due && <span className="font-semibold text-ink">, follow up {x.due}</span>}</p><select className="field min-h-9 py-1 text-sm" aria-label={`Stage of ${x.name}`} value={x.stage} onChange={(e) => go(x.id, e.target.value)}>{stages.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select></li>)}</ul>
    </section>); })}</div>;
}

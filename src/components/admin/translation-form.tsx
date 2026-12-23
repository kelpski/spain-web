"use client";
import Link from "next/link";
import { useState } from "react";
import { Button } from "../ui/button";
import { useAct, useLeaveGuard } from "./kit";
import { saveTranslation } from "@/lib/admin/translations";
import { cn } from "@/lib/cn";
export function TranslationForm({ entity, id, lang, langs, rows }: { entity: string; id: string; lang: string; langs: [string, string][]; rows: { text: string; value: string; standard: string }[] }) {
  const [v, setV] = useState(() => Object.fromEntries(rows.map((r) => [r.text, r.value]))), [dirty, setDirty] = useState(false), { run, busy } = useAct();
  useLeaveGuard(dirty);
  return <form onSubmit={(e) => { e.preventDefault(); run(() => saveTranslation(entity, id, lang, v), () => setDirty(false)); }}>
    <nav aria-label="Language" className="mb-4 flex w-fit rounded-brand border border-line bg-white p-0.5">{langs.map(([l, n]) => <Link key={l} href={`?lang=${l}`} aria-current={l === lang ? "page" : undefined} className={cn("grid h-9 place-items-center rounded-lg px-3 font-medium max-md:h-11", l === lang && "bg-pale text-primary")}>{n}</Link>)}</nav>
    <div className="card divide-y divide-line">{rows.map((r, i) => <div key={r.text} className="grid gap-3 p-4 md:grid-cols-2"><p id={`en-${i}`} lang="en" className="whitespace-pre-wrap break-words text-muted">{r.text}</p><textarea lang={lang} aria-labelledby={`en-${i}`} className="field" rows={Math.min(12, Math.max(1, Math.ceil(r.text.length / 45)))} placeholder={r.standard} value={v[r.text]} onChange={(e) => { setV({ ...v, [r.text]: e.target.value }); setDirty(true); }} /></div>)}</div>
    <div className="sticky bottom-0 mt-4 flex justify-end border-t border-line bg-white/95 py-3"><Button type="submit" size="sm" disabled={busy}>Save</Button></div>
  </form>;
}

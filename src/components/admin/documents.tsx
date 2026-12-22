"use client";
import { useRef, useState } from "react";
import { Button } from "../ui/button";
import { ActButton } from "./act-button";
import { useAct, useToast } from "./kit";
import { deleteDocument, saveDocument, signDocument } from "@/lib/admin/crm";
import { date } from "@/lib/format";
export function Documents({ agency, list }: { agency: string; list: { id: string; name: string; size: number; created_at: string }[] }) {
  const input = useRef<HTMLInputElement>(null), [busy, setBusy] = useState(false), toast = useToast(), { run } = useAct();
  const send = async (f?: File) => { if (!f) return; setBusy(true); try { const s = await signDocument(agency, f.type, f.size); if (!s.ok) throw new Error(s.error); const r = await fetch(s.url, { method: "PUT", headers: { "Content-Type": f.type }, body: f }); if (!r.ok) throw new Error("The upload was refused. Try again."); run(() => saveDocument(agency, { name: f.name, path: s.path, mime: f.type, size: f.size })); } catch (e) { toast((e as Error).message, true); } setBusy(false); };
  return <><ul className="divide-y divide-line">{list.map((d) => <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 py-2"><span className="min-w-0"><a className="link break-all" href={`/admin/api/document/?id=${d.id}`} target="_blank" rel="noreferrer">{d.name}</a><span className="block text-sm text-muted">{date(d.created_at)}, {Math.max(1, Math.round(d.size / 1024))} KB</span></span><ActButton variant="danger" action={deleteDocument.bind(null, d.id)} confirm={{ title: "Delete this document?", text: `“${d.name}” is removed from storage. This can't be undone.`, action: "Delete document" }}>Delete</ActButton></li>)}</ul>
    <input ref={input} type="file" accept=".pdf,.docx,.jpg,.jpeg,.png" className="sr-only" tabIndex={-1} aria-label="Add a document" onChange={(e) => { void send(e.target.files?.[0]); e.target.value = ""; }} /><Button className="mt-2" size="sm" variant="subtle" disabled={busy} onClick={() => input.current?.click()}>{busy ? "Uploading…" : "Add document"}</Button><p className="mt-2 text-sm text-muted">Agreements are private. Links to them work for one minute.</p></>;
}

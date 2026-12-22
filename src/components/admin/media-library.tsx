"use client";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Upload } from "lucide-react";
import { Button } from "../ui/button";
import { Sheet } from "../ui/dialog";
import { Field } from "../ui/field";
import { Confirm, useToast } from "./kit";
import { Empty, Head } from "./ui";
import { sendImage } from "./upload";
import { deleteAsset, findMedia, saveAsset, type Asset } from "@/lib/admin/library";
import { mediaUrl } from "@/lib/env";
export function MediaLibrary({ site, first, more: m0, note }: { site: string; first: Asset[]; more: boolean; note?: string }) {
  const [list, setList] = useState(first), [more, setMore] = useState(m0), [page, setPage] = useState(1), [q, setQ] = useState(""), [open, setOpen] = useState<Asset | null>(null), [progress, setProgress] = useState<string | null>(null), input = useRef<HTMLInputElement>(null), toast = useToast(), touched = useRef(false);
  const load = useCallback(async (p: number) => { const r = await findMedia(site, q, p); setList((l) => (p === 1 ? r.items : [...l, ...r.items])); setMore(r.more); setPage(p); }, [site, q]);
  useEffect(() => { if (!touched.current) return; const t = setTimeout(() => void load(1), 300); return () => clearTimeout(t); }, [load]);
  const upload = async (files: FileList | null) => { const l = [...(files ?? [])]; for (const [i, f] of l.entries()) { try { await sendImage(f, { site }, (n) => setProgress(`${i + 1} of ${l.length}, ${n}%`)); } catch (e) { toast(`${f.name}: ${(e as Error).message}`, true); } } setProgress(null); void load(1); };
  return <><Head title="Media library" note={note}><input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Upload photographs" onChange={(e) => { void upload(e.target.files); e.target.value = ""; }} /><Button size="sm" disabled={!!progress} onClick={() => input.current?.click()}><Upload size={17} aria-hidden />{progress ?? "Upload"}</Button></Head>
    <input type="search" className="field mb-4 max-w-sm" aria-label="Search the library" placeholder="Search descriptions" value={q} onChange={(e) => { touched.current = true; setQ(e.target.value); }} />
    {!list.length ? <div className="card"><Empty>{q ? "Nothing matches. Try another word." : "No photographs yet."}</Empty></div> : <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">{list.map((a) => <li key={a.path}><button type="button" className="block w-full text-left" onClick={() => setOpen(a)}><span className="relative block aspect-[4/3] overflow-hidden rounded-brand bg-pale"><Image src={mediaUrl(a.path)} alt="" fill sizes="(min-width:1024px) 220px, 45vw" className="object-cover" /></span><span className="mt-1 block truncate text-sm">{a.alt || <span className="font-semibold text-danger">No description</span>}</span></button></li>)}</ul>}
    {more && <Button className="mt-5" size="sm" variant="subtle" onClick={() => void load(page + 1)}>Show more</Button>}
    <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)} title="Photograph" side="right">{open && <div className="space-y-4"><div className="relative aspect-[4/3] overflow-hidden rounded-brand bg-pale"><Image src={mediaUrl(open.path)} alt={open.alt} fill sizes="440px" className="object-contain" /></div><p className="text-sm text-muted">{open.width} by {open.height} pixels{open.size ? `, ${Math.round(open.size / 1024)} KB` : ""}</p>
      <Field label="Description" hint="Read aloud to people who can't see it. Places that already use this photograph keep their own description."><textarea className="field" rows={2} value={open.alt} maxLength={300} onChange={(e) => setOpen({ ...open, alt: e.target.value })} /></Field><Field label="Credit" hint="Only if the licence asks for it"><input className="field" value={open.credit ?? ""} maxLength={200} onChange={(e) => setOpen({ ...open, credit: e.target.value })} /></Field>
      <div className="flex gap-2"><Button size="sm" onClick={async () => { const r = await saveAsset(open.path, open.alt, open.credit ?? ""); toast(r.ok ? "Saved" : r.error, !r.ok); if (r.ok) { setList((l) => l.map((x) => (x.path === open.path ? open : x))); setOpen(null); } }}>Save</Button><Confirm title="Delete this photograph?" text="It is removed from storage for good. A photograph that is still in use can't be deleted." action="Delete photograph" onConfirm={async () => { const r = await deleteAsset(open.path); toast(r.ok ? "Photograph deleted" : r.error, !r.ok); if (r.ok) { setList((l) => l.filter((x) => x.path !== open.path)); setOpen(null); } }}>{(go) => <Button size="sm" variant="danger" onClick={go}>Delete</Button>}</Confirm></div></div>}</Sheet></>;
}

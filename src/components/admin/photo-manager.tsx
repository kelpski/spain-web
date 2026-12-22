"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, RotateCw, Star, Trash2, UploadCloud, X } from "lucide-react";
import { Button } from "../ui/button";
import { Confirm, useToast } from "./kit";
import { sendImage } from "./upload";
import { describePhoto, orderPhotos, removePhoto, setCover } from "@/lib/admin/properties";
import { cn } from "@/lib/cn";
import { mediaUrl } from "@/lib/env";
import type { Photo } from "@/lib/types";

type Job = { id: string; file: File; progress: number; error?: string };
const MAX = 50;
export function PhotoManager({ property, site, initial, onChange }: { property: string; site: string; initial: Photo[]; onChange: () => void }) {
  const [photos, setPhotos] = useState(initial), [jobs, setJobs] = useState<Job[]>([]), [over, setOver] = useState(false), [drag, setDrag] = useState<string | null>(null), input = useRef<HTMLInputElement>(null), toast = useToast(), next = useRef(Math.max(-1, ...initial.map((p) => p.position)) + 1);
  const patch = (id: string, p: Partial<Job>) => setJobs((l) => l.map((j) => (j.id === id ? { ...j, ...p } : j)));
  const send = async (j: Job & { position: number }) => {
    patch(j.id, { error: undefined, progress: 0 });
    try {
      const r = await sendImage(j.file, { site, property, position: j.position }, (progress) => patch(j.id, { progress }));
      if (r.photo) { const p = r.photo; setPhotos((l) => [...l, p].sort((a, b) => a.position - b.position)); }
      setJobs((l) => l.filter((x) => x.id !== j.id)); onChange();
    } catch (e) { patch(j.id, { error: (e as Error).message }); }
  };
  const add = async (files: FileList | File[]) => {
    const room = MAX - photos.length - jobs.length, list = [...files]; if (!list.length) return;
    if (list.length > room) toast(room > 0 ? `A property can have ${MAX} photographs. The first ${room} are being added.` : `This property already has ${MAX} photographs.`, true);
    const fresh = list.slice(0, Math.max(0, room)).map((file) => ({ id: crypto.randomUUID(), file, progress: 0, position: next.current++ }));
    setJobs((l) => [...l, ...fresh]);
    // Three at a time keeps a phone connection usable.
    const queue = [...fresh];
    if (!photos.length && queue.length) await send(queue.shift()!); // the first one chosen becomes the cover
    await Promise.all(Array.from({ length: 3 }, async () => { for (let j = queue.shift(); j; j = queue.shift()) await send(j); }));
  };
  const reorder = (from: number, to: number) => {
    if (to < 0 || to >= photos.length || from === to) return; const before = photos, l = [...photos]; l.splice(to, 0, l.splice(from, 1)[0]); setPhotos(l);
    void orderPhotos(property, l.map((p) => p.id)).then((r) => { if (!r.ok) { setPhotos(before); toast(r.error, true); } });
  };
  const icon = "grid size-9 place-items-center rounded-md hover:bg-pale disabled:opacity-30 max-md:size-11";
  return (
    <div>
      <div onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }} onDragLeave={() => setOver(false)} onDrop={(e) => { if (e.dataTransfer.files.length) { e.preventDefault(); setOver(false); void add(e.dataTransfer.files); } }}
        className={cn("flex flex-col items-center gap-2 rounded-brand border-2 border-dashed border-line px-4 py-6 text-center", over && "border-primary bg-pale")}>
        <UploadCloud className="text-primary" aria-hidden /><p className="font-semibold">Drop photographs here</p><p className="text-sm text-muted">JPG, PNG or WebP, up to 30 MB each and {MAX} per property. Location data is removed.</p>
        <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" tabIndex={-1} aria-label="Add photographs" onChange={(e) => { void add(e.target.files ?? []); e.target.value = ""; }} /><Button size="sm" variant="outline" onClick={() => input.current?.click()}>Choose photographs</Button>
      </div>
      {jobs.length > 0 && <ul className="mt-3 space-y-2" aria-label="Uploads">{jobs.map((j) => <li key={j.id} className="rounded-brand border border-line px-3 py-2"><div className="flex items-center justify-between gap-3"><span className="truncate text-sm font-semibold">{j.file.name}</span>{j.error ? <span className="flex shrink-0"><button type="button" className={icon} aria-label={`Retry ${j.file.name}`} onClick={() => void send({ ...j, position: next.current++ })}><RotateCw size={16} /></button><button type="button" className={icon} aria-label={`Dismiss ${j.file.name}`} onClick={() => setJobs((l) => l.filter((x) => x.id !== j.id))}><X size={16} /></button></span> : <span className="text-sm text-muted">{j.progress < 90 ? `${j.progress}%` : "Processing"}</span>}</div>{j.error ? <p role="alert" className="text-sm font-semibold text-danger">{j.error}</p> : <progress max={100} value={j.progress} className="h-1.5 w-full accent-primary" aria-label={`Uploading ${j.file.name}`} />}</li>)}</ul>}
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Photographs">{photos.map((p, i) => (
        <li key={p.id} draggable onDragStart={(e) => { setDrag(p.id); e.dataTransfer.effectAllowed = "move"; }} onDragEnd={() => setDrag(null)} onDragOver={(e) => drag && e.preventDefault()} onDrop={(e) => { if (drag) { e.preventDefault(); reorder(photos.findIndex((x) => x.id === drag), i); setDrag(null); } }} className={cn("rounded-brand border border-line bg-white p-2", drag === p.id && "opacity-50")}>
          <div className="relative aspect-[4/3] cursor-grab overflow-hidden rounded-lg bg-pale"><Image src={mediaUrl(p.path)} alt={p.alt || `Photograph ${i + 1}`} fill sizes="(min-width:1280px) 260px, 50vw" className="object-cover" draggable={false} />{p.is_cover && <span className="absolute left-2 top-2 rounded-md bg-accent px-2 py-0.5 text-sm font-semibold">Cover</span>}</div>
          <input className="field mt-2" aria-label={`Description of photograph ${i + 1}`} placeholder="Describe what it shows" defaultValue={p.alt} maxLength={300} onBlur={(e) => { const alt = e.target.value; if (alt !== p.alt) void describePhoto(property, p.id, alt).then((r) => r.ok ? setPhotos((l) => l.map((x) => (x.id === p.id ? { ...x, alt } : x))) : toast(r.error, true)); }} />
          <div className="mt-1 flex justify-between"><div className="flex"><button type="button" className={icon} aria-label={`Move photograph ${i + 1} earlier`} disabled={!i} onClick={() => reorder(i, i - 1)}><ArrowLeft size={16} /></button><button type="button" className={icon} aria-label={`Move photograph ${i + 1} later`} disabled={i === photos.length - 1} onClick={() => reorder(i, i + 1)}><ArrowRight size={16} /></button></div>
            <div className="flex"><button type="button" className={icon} aria-label={`Make photograph ${i + 1} the cover`} disabled={p.is_cover} onClick={() => void setCover(property, p.id).then((r) => { if (!r.ok) return toast(r.error, true); setPhotos((l) => l.map((x) => ({ ...x, is_cover: x.id === p.id }))); toast("Cover photograph changed"); })}><Star size={16} /></button>
              <Confirm title="Remove this photograph?" text="It disappears from the property. This can't be undone." action="Remove" onConfirm={() => void removePhoto(property, p.id).then((r) => { if (!r.ok) return toast(r.error, true); setPhotos((l) => l.filter((x) => x.id !== p.id).map((x) => (x.id === r.cover ? { ...x, is_cover: true } : x))); onChange(); })}>{(open) => <button type="button" className={cn(icon, "text-danger")} aria-label={`Remove photograph ${i + 1}`} onClick={open}><Trash2 size={16} /></button>}</Confirm></div></div>
        </li>))}</ul>
    </div>
  );
}

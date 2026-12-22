"use client";
import type { Img, Photo } from "@/lib/types";
async function api<T>(body: object): Promise<T> {
  const r = await fetch("/admin/api/upload/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({ error: "The server didn't answer. Try again." }));
  if (!r.ok) throw new Error(j.error); return j;
}
/** One photograph: ask for an address, send the file with progress, then have it cleaned and stored. */
export async function sendImage(file: File, o: { site: string; property?: string; position?: number; alt?: string }, progress: (n: number) => void = () => {}): Promise<{ image?: Img; photo?: Photo }> {
  const { path, url } = await api<{ path: string; url: string }>({ op: "sign", site: o.site, type: file.type, size: file.size });
  await new Promise<void>((done, stop) => {
    const x = new XMLHttpRequest(); x.open("PUT", url); x.setRequestHeader("Content-Type", file.type);
    x.upload.onprogress = (e) => progress(e.lengthComputable ? Math.round((e.loaded / e.total) * 90) : 50);
    x.onload = () => (x.status < 300 ? done() : stop(new Error("The upload was refused. Try again."))); x.onerror = () => stop(new Error("The connection dropped. Try again.")); x.send(file);
  });
  progress(95);
  const r = await api<{ image?: Img; photo?: Photo }>({ op: "finish", upload: path, ...o }); progress(100); return r;
}

"use client";
import { DropdownMenu as M } from "radix-ui";
import { MoreHorizontal } from "lucide-react";
import { useState } from "react";
import { Button } from "../ui/button";
import { Sheet } from "../ui/dialog";
import { useAct } from "./kit";
import { destroyProperty, duplicateProperty, restoreProperty, setFeatured, setStatus, trashProperty } from "@/lib/admin/properties";
import type { Status } from "@/lib/types";

type P = { id: string; site_id: string; slug: string; title: string; reference: string; status: Status; is_featured: boolean; deleted_at: string | null };
const ask = {
  sold: { title: "Mark as sold?", text: "It leaves search and the homepage, and enquiries close. Its page stays online with a Sold label.", action: "Mark as sold" },
  trash: { title: "Delete this property?", text: "It leaves the website now and stays in the recycle bin for 30 days.", action: "Delete" },
  destroy: { title: "Delete for good?", text: "The property and its photographs are removed. This can't be undone.", action: "Delete for good" },
  hide: { title: "Hide from the website?", text: "Visitors who open its page will see that it isn't available.", action: "Hide" },
} as const;
const I = ({ children, on, danger }: { children: React.ReactNode; on: () => void; danger?: boolean }) => <M.Item onSelect={on} className={`flex min-h-10 cursor-default items-center rounded-md px-3 outline-none data-[highlighted]:bg-pale max-md:min-h-12 ${danger ? "text-danger" : ""}`}>{children}</M.Item>;
export function PropertyMenu({ p, owner, inEditor }: { p: P; owner: boolean; inEditor?: boolean }) {
  const { run, busy } = useAct(), [confirm, setConfirm] = useState<keyof typeof ask | null>(null), live = ["available", "reserved", "sold"].includes(p.status);
  const go = { sold: () => run(() => setStatus(p.id, "sold")), trash: () => run(() => trashProperty(p.id)), destroy: () => run(() => destroyProperty(p.id)), hide: () => run(() => setStatus(p.id, "hidden")) };
  const a = confirm && ask[confirm], dialog = <Sheet open={!!a} onOpenChange={() => setConfirm(null)} title={a?.title ?? ""} footer={<div className="flex justify-end gap-2"><Button size="sm" variant="subtle" onClick={() => setConfirm(null)}>Cancel</Button><Button size="sm" variant={confirm === "sold" ? "primary" : "danger"} onClick={() => { if (confirm) go[confirm](); setConfirm(null); }}>{a?.action}</Button></div>}><p className="text-muted">{a?.text}</p></Sheet>;
  if (p.deleted_at) return <div className="flex gap-2"><Button size="xs" variant="outline" disabled={busy} onClick={() => run(() => restoreProperty(p.id))}>Restore</Button>{owner && <Button size="xs" variant="danger" disabled={busy} onClick={() => setConfirm("destroy")}>Delete for good</Button>}{dialog}</div>;
  return <><M.Root><M.Trigger asChild><Button size={inEditor ? "icon" : "xs"} variant="subtle" className={inEditor ? "size-10" : ""} disabled={busy} aria-label={`More actions for ${p.title || p.reference}`}><MoreHorizontal size={18} /></Button></M.Trigger>
    <M.Portal><M.Content align="end" sideOffset={4} className="fade-in z-50 min-w-52 rounded-brand border border-line bg-white p-1.5 font-medium shadow-[0_4px_24px_rgb(28_43_51/.12)]">
      {live && <M.Item asChild><a className="flex min-h-10 items-center rounded-md px-3 outline-none data-[highlighted]:bg-pale" href={p.site_id === "italy" ? `/admin/api/open/?site=italy&to=/en/properties/${p.slug}/` : `/en/properties/${p.slug}/`} target="_blank" rel="noreferrer">View on the website</a></M.Item>}
      <M.Item asChild><a className="flex min-h-10 items-center rounded-md px-3 outline-none data-[highlighted]:bg-pale" href={`/api/preview/?site=${p.site_id}&to=/en/properties/${p.slug}/`} target="_blank" rel="noreferrer">Preview</a></M.Item>
      {["available", "reserved"].includes(p.status) && <I on={() => run(() => setFeatured(p.id, !p.is_featured))}>{p.is_featured ? "Stop featuring" : "Feature on the homepage"}</I>}
      {["reserved", "sold"].includes(p.status) && <I on={() => run(() => setStatus(p.id, "available"))}>Mark as available</I>}
      {["available", "sold"].includes(p.status) && <I on={() => run(() => setStatus(p.id, "reserved"))}>Mark as reserved</I>}
      {["available", "reserved"].includes(p.status) && <I on={() => setConfirm("sold")}>Mark as sold</I>}
      <I on={() => run(() => duplicateProperty(p.id))}>Duplicate</I>
      {live && <I on={() => setConfirm("hide")}>Hide</I>}
      {p.status === "hidden" && <I on={() => run(() => setStatus(p.id, "draft"))}>Move back to drafts</I>}
      <M.Separator className="my-1 h-px bg-line" /><I danger on={() => setConfirm("trash")}>Delete</I>
    </M.Content></M.Portal></M.Root>{dialog}</>;
}

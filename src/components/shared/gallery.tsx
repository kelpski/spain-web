"use client";
import { Dialog } from "radix-ui";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Images, LayoutPanelTop, X } from "lucide-react";
import Image from "next/image";
import { Photo } from "@/components/shared/photo";
import { useSay } from "@/components/shared/words";
import { Button } from "@/components/ui/button";
import { useReturnFocus } from "@/components/ui/return-focus";
import { cn } from "@/lib/cn";
import { mediaUrl } from "@/lib/env";
import type { Img } from "@/lib/types";

type Shot = Img & { caption?: string | null };
export function Gallery({ photos, plans, title, allLabel }: { photos: Shot[]; plans: Shot[]; title: string; allLabel: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const [at, setAt] = useState(0), _ = useSay();
  const strip = useRef<HTMLUListElement>(null);
  const all = [...photos, ...plans], n = photos.length;
  const alt = (p: Shot, i: number) => p.alt || _("{title}, photograph {n}", { title, n: i + 1 });
  const grid = n >= 5 ? 5 : n >= 3 ? 3 : n;
  return (
    <div className="relative">
      <ul ref={strip} onScroll={(e) => setAt(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))} className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] md:hidden" aria-label={_("Photographs")}>
        {photos.map((p, i) => <li key={p.path + i} className="relative aspect-[4/3] w-full shrink-0 snap-center"><button type="button" className="absolute inset-0" onClick={() => setOpen(i)} aria-label={_("Open photograph {i} of {n}", { i: i + 1, n })}><Photo img={p} alt={alt(p, i)} sizes="100vw" priority={i === 0} /></button></li>)}
      </ul>
      {n > 0 && <p className="absolute bottom-3 right-3  bg-ink/75 px-2.5 py-1 text-sm font-semibold text-white md:hidden" aria-hidden>{at + 1} / {n}</p>}
      <div className={cn("hidden gap-2 overflow-hidden rounded-brand md:grid md:h-[min(62vh,40rem)]", grid === 5 && "grid-cols-4 grid-rows-2", grid === 3 && "grid-cols-3 grid-rows-2", grid === 2 && "grid-cols-2")}>
        {photos.slice(0, grid).map((p, i) => (
          <button key={p.path + i} type="button" onClick={() => setOpen(i)} aria-label={_("Open photograph {i} of {n}", { i: i + 1, n })} className={cn("group relative overflow-hidden bg-pale focus-visible:-outline-offset-4 focus-visible:outline-white", i === 0 && grid >= 3 && "col-span-2 row-span-2")}>
            <Photo img={p} alt={alt(p, i)} priority={i === 0} sizes={i === 0 ? "(min-width: 1440px) 720px, 60vw" : "(min-width: 1440px) 360px, 25vw"} className="transition-transform duration-350 group-hover:scale-[1.015]" /></button>))}
      </div>
      {n > 0 && <div className="absolute bottom-3 left-3 flex gap-2 md:bottom-4 md:left-auto md:right-4">
        {n > 1 && <Button size="sm" variant="light" onClick={() => setOpen(0)}><Images size={18} strokeWidth={1.75} aria-hidden />{allLabel}</Button>}
        {plans.length > 0 && <Button size="sm" variant="light" onClick={() => setOpen(n)}><LayoutPanelTop size={18} strokeWidth={1.75} aria-hidden />{_("Floor plan")}</Button>}
      </div>}
      <Lightbox shots={all} plansFrom={n} index={open} onClose={() => { if (open !== null && strip.current && open < n) strip.current.scrollTo({ left: open * strip.current.clientWidth }); setOpen(null); }} onIndex={setOpen} alt={alt} title={title} />
    </div>
  );
}

function Lightbox({ shots, plansFrom, index, onClose, onIndex, alt, title }: { shots: Shot[]; plansFrom: number; index: number | null; onClose: () => void; onIndex: (i: number) => void; alt: (p: Shot, i: number) => string; title: string }) {
  const _ = useSay(), n = shots.length, start = useRef<{ x: number; y: number } | null>(null), thumbs = useRef<HTMLDivElement>(null), focus = useReturnFocus();
  const move = useCallback((d: number) => { if (index !== null) onIndex((index + d + n) % n); }, [index, n, onIndex]);
  useEffect(() => { thumbs.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: "nearest", inline: "center" }); }, [index]);
  if (index === null) return null;
  const s = shots[index], arrow = "absolute top-1/2 z-10 hidden size-12 -translate-y-1/2 place-items-center rounded-brand bg-white text-ink hover:bg-pale md:grid";
  return (
    <Dialog.Root open onOpenChange={(o) => !o && onClose()}><Dialog.Portal>
      <Dialog.Content {...focus} aria-describedby={undefined} className="on-dark fade-in fixed inset-0 z-50 flex flex-col bg-[#14162a] text-white outline-none" onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}>
        <div className="flex h-14 shrink-0 items-center justify-between pl-4 pr-2 pt-[env(safe-area-inset-top)] box-content"><Dialog.Title className="sr-only">{_("Photographs: {title}", { title })}</Dialog.Title><p className="font-semibold" aria-live="polite">{index >= plansFrom ? `${_("Floor plan")} ` : ""}{index + 1} / {n}</p><Dialog.Close className="grid size-12 place-items-center rounded-brand hover:bg-white/10" aria-label={_("Close photographs")}><X size={24} strokeWidth={1.75} /></Dialog.Close></div>
        <div className="relative min-h-0 flex-1 touch-pan-y md:mx-20" onPointerDown={(e) => { start.current = { x: e.clientX, y: e.clientY }; }} onPointerUp={(e) => { const a = start.current; start.current = null; if (a && Math.abs(e.clientX - a.x) > 45 && Math.abs(e.clientX - a.x) > Math.abs(e.clientY - a.y)) move(e.clientX < a.x ? 1 : -1); }}>
          <Image key={s.path + index} src={mediaUrl(s.path)} alt={alt(s, index)} fill sizes="100vw" quality={75} draggable={false} className={cn("fade-in select-none object-contain", index >= plansFrom && "bg-white")} />
        </div>
        {n > 1 && <><button type="button" className={cn(arrow, "left-4")} onClick={() => move(-1)} aria-label={_("Previous photograph")}><ChevronLeft /></button><button type="button" className={cn(arrow, "right-4")} onClick={() => move(1)} aria-label={_("Next photograph")}><ChevronRight /></button></>}
        {(s.caption || s.credit) && <p className="px-4 pt-3 text-center text-sm text-white/85">{[s.caption, s.credit].filter(Boolean).join(". ")}</p>}
        {n > 1 && <div ref={thumbs} className="flex shrink-0 gap-2 overflow-x-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{shots.map((p, i) => <button key={p.path + i} type="button" aria-label={_("Show photograph {n}", { n: i + 1 })} aria-current={i === index} onClick={() => onIndex(i)} className="relative h-14 w-20 shrink-0 overflow-hidden  opacity-60 transition-opacity hover:opacity-100 aria-[current=true]:opacity-100 aria-[current=true]:outline-2 aria-[current=true]:outline-offset-2 aria-[current=true]:outline-white"><Photo img={p} alt="" sizes="80px" /></button>)}</div>}
      </Dialog.Content></Dialog.Portal></Dialog.Root>
  );
}

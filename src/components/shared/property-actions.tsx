"use client";
import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Map as MapIcon, MessageCircle, Play, Share2 } from "lucide-react";
import { useSay } from "@/components/shared/words";
import { Button } from "@/components/ui/button";
import { saveConsent, useConsent } from "@/components/shared/consent";
import { MAP_STYLE_URL } from "@/lib/env";
import { waLink } from "@/lib/format";
import { track } from "@/lib/track";

const MapView = dynamic(() => import("@/components/shared/map-view"), { ssr: false });

export function Share({ title, url, label, copied }: { title: string; url: string; label: string; copied: string }) {
  const [done, setDone] = useState(false);
  return <Button variant="ghost" size="sm" onClick={async () => { try { if (navigator.share) await navigator.share({ title, url }); else { await navigator.clipboard.writeText(url); setDone(true); setTimeout(() => setDone(false), 2500); } } catch { /* the person closed the share sheet */ } }}><Share2 size={18} strokeWidth={1.75} aria-hidden /><span aria-live="polite">{done ? copied : label}</span></Button>;
}
export function PropertyView({ reference }: { reference: string }) { useEffect(() => track("Property view", { reference }), [reference]); return null; }

export function StickyActions({ number, text, reference, label }: { number?: string; text: string; reference: string; label: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-white px-4 pb-[max(.75rem,env(safe-area-inset-bottom))] pt-3 lg:hidden">
      {number && <Button asChild variant="outline" className="flex-1 px-3"><a href={waLink(number, text)} target="_blank" rel="noopener noreferrer" onClick={() => track("WhatsApp", { reference })}><MessageCircle size={19} strokeWidth={1.75} aria-hidden />WhatsApp</a></Button>}
      <Button asChild className="flex-1 px-3"><a href="#enquire">{label}</a></Button>
    </div>
  );
}
export function LocationMap({ lat, lng, children, site = "spain" }: { lat: number; lng: number; children?: ReactNode; site?: string }) {
  const [open, setOpen] = useState(false), consent = useConsent(), _ = useSay();
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="group relative block h-72 w-full overflow-hidden rounded-brand bg-pale p-5 md:h-96">{children}<span className="absolute bottom-4 left-4 inline-flex min-h-11 items-center gap-2 rounded-button bg-white px-4 font-semibold text-primary group-hover:underline"><MapIcon size={18} strokeWidth={1.75} aria-hidden />{_("Open the map")}</span></button>;
  return <><MapView site={site} pins={[{ id: "p", lat, lng, label: "" }]} radiusKm={1.6} tiles={!!consent?.embeds} className="h-80 w-full overflow-hidden rounded-brand md:h-[26rem]" />{MAP_STYLE_URL && consent !== undefined && !consent?.embeds && <button type="button" className="link mt-3 min-h-11 text-[15px]" onClick={() => saveConsent(!!consent?.analytics, true)}>{_("Show streets and towns (loads map images from another company)")}</button>}</>;
}
/** Nothing is requested from the video company until the visitor asks for it. */
export function Video({ url, title }: { url: string; title: string }) {
  const [on, setOn] = useState(false), _ = useSay();
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,20})/)?.[1], vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)?.[1];
  const src = yt ? `https://www.youtube-nocookie.com/embed/${yt}?autoplay=1` : vm ? `https://player.vimeo.com/video/${vm}?dnt=1&autoplay=1` : null;
  if (!src) return <a href={url} target="_blank" rel="noopener noreferrer" className="link inline-flex min-h-11 items-center gap-2"><Play size={18} aria-hidden />{title || _("Watch the video")}</a>;
  return <div className="relative aspect-video overflow-hidden rounded-brand bg-primary">{on ? <iframe src={src} title={title || _("Property video")} allow="autoplay; fullscreen; picture-in-picture" allowFullScreen className="absolute inset-0 size-full" /> : <button type="button" onClick={() => setOn(true)} className="on-dark absolute inset-0 grid place-items-center text-white"><span className="text-center"><Play size={40} strokeWidth={1.25} className="mx-auto" aria-hidden /><span className="mt-3 block font-semibold">{title || _("Play the video")}</span><span className="block text-sm text-white/85">{_("Plays from {x}, which may set cookies", { x: yt ? "YouTube" : "Vimeo" })}</span></span></button>}</div>;
}

/** Stays beside the text while scrolling. When the card is taller than the window it stops with its end in view, so the button is always reachable. */
export function StickyCard({ id, children, className }: { id: string; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!, fit = () => { el.style.top = `${Math.min(96, window.innerHeight - el.offsetHeight - 24)}px`; };
    const o = new ResizeObserver(fit); o.observe(el); window.addEventListener("resize", fit); fit();
    return () => { o.disconnect(); window.removeEventListener("resize", fit); };
  }, []);
  return <aside id={id} ref={ref} className={className}>{children}</aside>;
}

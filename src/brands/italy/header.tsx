"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Mail, MessageCircle } from "lucide-react";
import { Dialog } from "radix-ui";
import { InstagramIcon } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { waLink } from "@/lib/format";
import { track } from "@/lib/track";
import { Logo } from "./logo";

type Item = { label: string; href: string };
/** On the homepage the header lies over the map and photograph; everywhere else it is a plain white bar that stays in reach. */
export function Header({ lang, nav, regions, whatsapp, email, social, labels }: { lang: string; nav: Item[]; regions: Item[]; whatsapp?: string; email?: string; social: { label: string; url: string }[]; labels: { menu: string; close: string; enquire: string } }) {
  const path = usePathname(), base = `/${lang}`, home = path.replace(/\/$/, "") === base, [menu, setMenu] = useState(false), [places, setPlaces] = useState(false), [seen, setSeen] = useState(path);
  if (seen !== path) { setSeen(path); setMenu(false); }
  const current = (h: string) => path.startsWith(base + h) || (h === "/areas/" && regions.some((r) => path.startsWith(base + r.href)));
  return (
    <header className={cn("z-30 max-lg:sticky max-lg:top-0", home ? "max-lg:bg-pale lg:absolute lg:inset-x-0 lg:top-[var(--bar,0px)]" : "sticky top-0 border-b border-line bg-white")}>
      <div className={cn("wrap flex h-16 items-center justify-between gap-4 lg:h-20", home && "lg:h-28")}>
        <Link href={`${base}/`} className="rounded-none"><Logo small className="lg:hidden" /><Logo small={!home} className="max-lg:hidden" /></Link>
        <div className={cn("flex items-center gap-8", home && "lg:on-dark lg:text-white")}>
          <nav aria-label="Main" className="hidden lg:block"><ul className="flex items-center gap-8">{nav.map((n) => <li key={n.href}><Link href={base + n.href} aria-current={current(n.href) ? "page" : undefined} className="flex min-h-11 items-center font-medium decoration-2 underline-offset-8 hover:underline aria-[current]:underline">{n.label}</Link></li>)}</ul></nav>
          <Button asChild size="sm" variant={home ? "light" : "primary"} className="max-sm:hidden"><Link href={home ? "#enquire" : `${base}/#enquire`}>{labels.enquire}</Link></Button>
          <Dialog.Root open={menu} onOpenChange={(o) => { setMenu(o); setPlaces(false); }}>
            <Dialog.Trigger className="min-h-11 rounded-button border-[1.5px] border-primary px-5 text-[15px] font-semibold lg:hidden">{labels.menu}</Dialog.Trigger>
            <Dialog.Portal><Dialog.Content aria-describedby={undefined} className="fade-in fixed inset-0 z-50 flex flex-col overflow-y-auto bg-primary text-white">
              {/* The name stands on white, the menu on navy, so nobody takes one for the other. */}
              <div className="shrink-0 bg-white text-primary"><div className="wrap flex h-24 items-center justify-between"><Dialog.Title><Logo /></Dialog.Title><Dialog.Close className="min-h-11 rounded-button border-[1.5px] border-primary px-5 text-[15px] font-semibold">{labels.close}</Dialog.Close></div></div>
              <nav aria-label="Main" className="on-dark wrap flex-1 py-3"><ul className="divide-y divide-white/20">{nav.map((n) => <li key={n.href}>{n.href === "/areas/" && regions.length ? <button type="button" aria-expanded={places} aria-controls="menu-areas" onClick={() => setPlaces(!places)} className="it-head flex min-h-16 w-full items-center justify-between text-left text-[1.75rem] leading-none">{n.label}<ChevronDown size={24} strokeWidth={1.75} aria-hidden className={cn("transition-transform duration-200", places && "rotate-180")} /></button>
                : <Link href={base + n.href} onClick={() => setMenu(false)} className="it-head flex min-h-16 items-center text-[1.75rem] leading-none">{n.label}</Link>}
                {n.href === "/areas/" && places && <ul id="menu-areas" className="fade-in pb-4">{[...regions, { label: "All areas on the map", href: n.href }].map((r) => <li key={r.href}><Link href={base + r.href} onClick={() => setMenu(false)} className="flex min-h-11 items-center text-lg underline-offset-4 hover:underline">{r.label}</Link></li>)}</ul>}</li>)}</ul></nav>
              <div className="on-dark wrap grid gap-1 pt-4 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
                {whatsapp && <a href={waLink(whatsapp)} onClick={() => track("WhatsApp", { place: "menu" })} className="flex min-h-11 items-center gap-3 font-semibold"><MessageCircle size={20} strokeWidth={1.75} aria-hidden /><span>WhatsApp <span className="whitespace-nowrap font-normal">{whatsapp}</span></span></a>}
                {email && <a href={`mailto:${email}`} className="flex min-h-11 items-center gap-3 break-all font-semibold"><Mail size={20} strokeWidth={1.75} aria-hidden />{email}</a>}
                {social.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-3 font-semibold"><InstagramIcon />{s.label}</a>)}
                <Button asChild className="mt-3"><Link href={`${base}/#enquire`} onClick={() => setMenu(false)}>{labels.enquire}</Link></Button></div>
            </Dialog.Content></Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}

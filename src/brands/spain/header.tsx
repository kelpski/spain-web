"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, MessageCircle, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { waLink } from "@/lib/format";
import { track } from "@/lib/track";
import { Logo } from "./logo";
import { InstagramIcon } from "@/components/shared/icons";

type Item = { label: string; href: string };
export type HeaderProps = { lang: string; nav: Item[]; regions: (Item & { areas: Item[] })[]; whatsapp?: string; social: { label: string; url: string }[]; labels: { menu: string; close: string; enquire: string } };

export function Header({ lang, nav, regions, whatsapp, social, labels }: HeaderProps) {
  const path = usePathname();
  const base = `/${lang}`;
  const [areas, setAreas] = useState(false);
  const [menu, setMenu] = useState(false);
  const box = useRef<HTMLLIElement>(null);
  const [seen, setSeen] = useState(path);
  if (seen !== path) { setSeen(path); setAreas(false); setMenu(false); }
  useEffect(() => {
    if (!areas) return;
    const away = (e: Event) => { if (!box.current?.contains(e.target as Node)) setAreas(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setAreas(false); box.current?.querySelector("button")?.focus(); } };
    document.addEventListener("pointerdown", away); document.addEventListener("focusin", away); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("focusin", away); document.removeEventListener("keydown", esc); };
  }, [areas]);
  const regionPaths = regions.map((r) => r.href);
  const current = (h: string) => path.startsWith(base + h) || (h === "/areas/" && regionPaths.some((p) => path.startsWith(base + p)));
  // On a wide homepage the header lies over the opening: the wordmark on the light half, the menu on the photograph.
  const over = path === `${base}/`;
  const linkClass = (on: boolean) => cn("flex min-h-11 items-center gap-1 border-b-2 border-transparent font-medium transition-colors hover:border-current", on && "border-current", over && "xl:text-white");
  return (
    <header className={cn("sticky top-0 z-30 border-b border-line bg-white", over && "xl:relative xl:h-0 xl:border-0 xl:bg-transparent")}>
      <div className="wrap flex h-16 items-center justify-between gap-4 lg:h-22">
        <Link href={`${base}/`} className="text-primary"><Logo className="hidden sm:block" /><Logo compact className="sm:hidden" /></Link>
        <nav aria-label="Main" className="ml-auto mr-3 hidden lg:block">
          <ul className={cn("flex items-center gap-6 text-ink", over ? "xl:gap-5 min-[90rem]:gap-6" : "xl:gap-8")}>
            {nav.map((n) => n.href === "/areas/" && regions.length ? (
              <li key={n.href} ref={box} className="relative">
                <button type="button" aria-expanded={areas} aria-controls="areas-menu" onClick={() => setAreas(!areas)} className={linkClass(current(n.href))}>{n.label}<ChevronDown size={16} aria-hidden className={cn("transition-transform duration-200", areas && "rotate-180")} /></button>
                {areas && (
                  <div id="areas-menu" className="fade-in absolute left-1/2 top-full mt-4 w-max -translate-x-1/2 rounded-brand border border-line bg-white p-6 text-ink">
                    <div className="flex gap-10">
                      {regions.map((r) => (
                        <div key={r.href}>
                          <Link href={base + r.href} className="font-head text-xl text-primary hover:underline">{r.label}</Link>
                          {r.areas.length > 0 && <ul className="mt-2 grid grid-cols-2 gap-x-8">{r.areas.map((a) => <li key={a.href}><Link href={base + a.href} className="block py-1.5 text-[15px] hover:text-primary hover:underline">{a.label}</Link></li>)}</ul>}
                        </div>
                      ))}
                    </div>
                    <Link href={`${base}/areas/`} className="link mt-4 inline-block text-[15px]">See all areas</Link>
                  </div>
                )}
              </li>
            ) : <li key={n.href}><Link href={base + n.href} aria-current={current(n.href) ? "page" : undefined} className={linkClass(current(n.href))}>{n.label}</Link></li>)}
          </ul>
        </nav>
        <div className="flex items-center gap-1">
          <Button asChild size="sm" className={cn(over && "xl:bg-white xl:text-primary xl:hover:bg-pale")}><Link href={`${base}/#enquire`}>{labels.enquire}</Link></Button>
          <Dialog.Root open={menu} onOpenChange={setMenu}>
            <Dialog.Trigger className="grid size-11 place-items-center rounded-brand lg:hidden" aria-label={labels.menu}><Menu size={24} strokeWidth={1.75} /></Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Content aria-describedby={undefined} className="fade-in fixed inset-0 z-50 flex flex-col overflow-y-auto bg-white">
                <div className="wrap flex h-16 shrink-0 items-center justify-between border-b border-line">
                  <Dialog.Title className="text-primary"><Logo compact /></Dialog.Title>
                  <Dialog.Close className="grid size-11 place-items-center" aria-label={labels.close}><X size={24} strokeWidth={1.75} /></Dialog.Close>
                </div>
                <nav aria-label="Main" className="wrap flex-1 py-4">
                  <ul className="divide-y divide-line">
                    {nav.map((n) => (
                      <li key={n.href}>
                        <Link href={base + n.href} onClick={() => setMenu(false)} className="flex min-h-14 items-center font-head text-2xl">{n.label}</Link>
                        {n.href === "/areas/" && regions.map((r) => (
                          <ul key={r.href} className="grid grid-cols-2 pb-3">
                            <li className="col-span-2"><Link href={base + r.href} onClick={() => setMenu(false)} className="flex min-h-11 items-center font-semibold text-primary">{r.label}</Link></li>
                            {r.areas.map((a) => <li key={a.href}><Link href={base + a.href} onClick={() => setMenu(false)} className="flex min-h-11 items-center text-muted">{a.label}</Link></li>)}
                          </ul>
                        ))}
                      </li>
                    ))}
                  </ul>
                </nav>
                <div className="wrap grid gap-2 border-t border-line bg-pale py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
                  {whatsapp && <a href={waLink(whatsapp)} onClick={() => track("WhatsApp", { place: "menu" })} className="flex min-h-11 items-center gap-3 font-semibold text-primary"><MessageCircle size={20} strokeWidth={1.75} aria-hidden />WhatsApp</a>}
                  {social.map((s) => <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-3 font-semibold text-primary"><InstagramIcon />{s.label}</a>)}
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}

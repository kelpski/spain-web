"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useSyncExternalStore, useTransition } from "react";
import { BarChart3, BookOpen, Building2, ContactRound, FileText, Handshake, Home, HousePlus, Images, Inbox, Languages, LayoutDashboard, LogOut, Mail, MapPin, Menu, PanelLeft, Route, Settings, Users, X } from "lucide-react";
import { Dialog } from "radix-ui";
import { Toasts } from "./kit";
import { chooseSite, signOut } from "@/lib/admin/auth-actions";
import { cn } from "@/lib/cn";

const items = [["", "Overview", LayoutDashboard], ["properties", "Properties", Home], ["enquiries", "Enquiries", Inbox, 1], ["submissions", "Homes sent in", HousePlus, 1], ["contacts", "Contacts", ContactRound, 1], ["agencies", "Agencies", Building2, 1], ["deals", "Deals", Handshake, 1], ["places", "Regions and areas", MapPin], ["guides", "Guides", BookOpen], ["content", "Website content", FileText], ["translations", "Translations", Languages], ["newsletter", "Newsletter", Mail, 1], ["media", "Media library", Images], ["analytics", "Analytics", BarChart3, 1], ["redirects", "Redirects", Route], ["users", "Users", Users, 1], ["settings", "Settings", Settings, 1]] as const;
const KEY = "admin-nav", subs = new Set<() => void>();
export function Shell({ children, sites, site, owner, name, unread }: { children: React.ReactNode; sites: { id: string; name: string; country: string }[]; site: string | null; owner: boolean; name: string; unread: Record<string, number> }) {
  const path = usePathname(), router = useRouter(), [busy, start] = useTransition(), [open, setOpen] = useState(false);
  const small = useSyncExternalStore((f) => (subs.add(f), () => void subs.delete(f)), () => localStorage.getItem(KEY) === "small", () => false);
  const nav = (compact: boolean) => <ul className="space-y-0.5">{items.filter((i) => owner || !i[3]).map(([slug, label, Icon]) => {
    const href = slug ? `/admin/${slug}/` : "/admin/", on = slug ? path.startsWith(href) : path === "/admin/" || path === "/admin";
    return <li key={slug}><Link href={href} onClick={() => setOpen(false)} aria-current={on ? "page" : undefined} title={compact ? label : undefined} className={cn("flex min-h-10 items-center gap-3 rounded-brand px-3 font-medium transition-colors max-lg:min-h-12", on ? "bg-pale font-semibold text-primary" : "text-ink hover:bg-sand")}><Icon size={19} strokeWidth={1.7} aria-hidden className="shrink-0" /><span className={compact ? "sr-only" : ""}>{label}</span>{unread[slug] > 0 && <span className={cn("ml-auto rounded-md bg-accent px-1.5 text-sm font-bold text-ink", compact && "sr-only")}>{unread[slug]}<span className="sr-only"> new</span></span>}</Link></li>;
  })}</ul>;
  const picker = sites.length > 1 && <label className="block"><span className="sr-only">Website</span><select className="field font-semibold" value={site ?? "all"} aria-busy={busy} onChange={(e) => { const v = e.target.value; start(async () => { await chooseSite(v); router.refresh(); }); }}><option value="all">All websites</option>{sites.map((s) => <option key={s.id} value={s.id}>{s.country}</option>)}</select></label>;
  const account = (compact: boolean) => <div className="mt-auto border-t border-line pt-3">{!compact && <p className="truncate px-3 pb-1 text-sm text-muted">{name}, {owner ? "Owner" : "Editor"}</p>}<form action={signOut}><button title="Sign out" className="flex min-h-10 w-full items-center gap-3 rounded-brand px-3 font-medium hover:bg-sand"><LogOut size={19} strokeWidth={1.7} aria-hidden /><span className={compact ? "sr-only" : ""}>Sign out</span></button></form></div>;
  return (
    <Toasts><div className="min-h-dvh lg:flex">
      <a href="#main" className="sr-only z-50 bg-white px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:left-2 focus:top-2">Skip to content</a>
      <aside className={cn("sticky top-0 hidden h-dvh shrink-0 flex-col gap-4 overflow-y-auto border-r border-line bg-white p-3 lg:flex", small ? "w-[4.25rem]" : "w-60")}>
        <div className="flex items-center justify-between pl-3 pt-1">{!small && <span className="font-bold tracking-tight text-primary">Buy Property</span>}<button type="button" aria-label={small ? "Widen the menu" : "Narrow the menu"} aria-expanded={!small} className="grid size-10 place-items-center rounded-brand text-muted hover:bg-sand" onClick={() => { localStorage.setItem(KEY, small ? "" : "small"); subs.forEach((f) => f()); }}><PanelLeft size={19} strokeWidth={1.7} /></button></div>
        {!small && picker}<nav aria-label="Admin">{nav(small)}</nav>{account(small)}
      </aside>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-white px-3 lg:hidden">
        <Dialog.Root open={open} onOpenChange={setOpen}><Dialog.Trigger className="grid size-11 place-items-center rounded-brand" aria-label="Menu"><Menu size={22} /></Dialog.Trigger>
          <Dialog.Portal><Dialog.Overlay className="fade-in fixed inset-0 z-40 bg-ink/45" /><Dialog.Content aria-describedby={undefined} className="fade-in fixed inset-y-0 left-0 z-50 flex w-72 flex-col gap-3 overflow-y-auto bg-white p-3"><div className="flex items-center justify-between pl-3"><Dialog.Title className="font-bold text-primary">Buy Property</Dialog.Title><Dialog.Close className="grid size-11 place-items-center" aria-label="Close menu"><X size={22} /></Dialog.Close></div><nav aria-label="Admin">{nav(false)}</nav>{account(false)}</Dialog.Content></Dialog.Portal></Dialog.Root>
        <div className="ml-auto w-44">{picker}</div>
      </header>
      <main id="main" className="min-w-0 flex-1 p-4 pb-24 md:p-7"><div className="mx-auto max-w-6xl">{children}</div></main>
    </div></Toasts>
  );
}

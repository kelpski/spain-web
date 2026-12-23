"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { useSay } from "./words";
import { Button } from "../ui/button";
import { cn } from "@/lib/cn";
import { MAP_STYLE_URL, PLAUSIBLE_DOMAIN, PLAUSIBLE_SRC } from "@/lib/env";
import { captureAttribution } from "@/lib/track";

export const POLICY_VERSION = "2026-12";
type Choice = { v: string; analytics: boolean; embeds: boolean; id: string };
const NAME = "bp_consent";
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const raw = () => document.cookie.split("; ").find((c) => c.startsWith(NAME + "="))?.slice(NAME.length + 1) ?? "";
function parse(s: string): Choice | null {
  try { const c = JSON.parse(decodeURIComponent(s)) as Choice; return c.v === POLICY_VERSION ? c : null; } catch { return null; }
}
export function useConsent(): Choice | null | undefined {
  const s = useSyncExternalStore((l) => (listeners.add(l), () => void listeners.delete(l)), raw, () => "server");
  return s === "server" ? undefined : parse(s);
}
export function saveConsent(analytics: boolean, embeds: boolean) {
  const previous = parse(raw());
  const c: Choice = { v: POLICY_VERSION, analytics, embeds, id: previous?.id ?? crypto.randomUUID() };
  document.cookie = `${NAME}=${encodeURIComponent(JSON.stringify(c))}; Path=/; Max-Age=15552000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
  emit();
  void fetch("/api/consent/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ visitor_id: c.id, analytics, embeds, version: c.v }), keepalive: true }).catch(() => {});
  if (previous?.analytics && !analytics) location.reload(); // withdrawal must also stop a script that is already running
}
export const openCookiePreferences = () => window.dispatchEvent(new Event("bp:cookies"));
export function CookieSettingsLink({ children, className }: { children: React.ReactNode; className?: string }) {
  return <button type="button" className={className} onClick={openCookiePreferences}>{children}</button>;
}

export function Consent({ cookieHref }: { cookieHref: string | null }) {
  const choice = useConsent(), _ = useSay();
  const [open, setOpen] = useState(false);
  const [detail, setDetail] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [embeds, setEmbeds] = useState(false);
  const path = usePathname();
  useEffect(() => { captureAttribution(); }, []);
  useEffect(() => {
    const show = () => { const c = parse(raw()); setAnalytics(!!c?.analytics); setEmbeds(!!c?.embeds); setDetail(true); setOpen(true); };
    window.addEventListener("bp:cookies", show);
    return () => window.removeEventListener("bp:cookies", show);
  }, []);
  // With no statistics or map provider configured there is nothing to ask about.
  const visible = open || (choice === null && !!(PLAUSIBLE_DOMAIN || MAP_STYLE_URL));
  const done = (a: boolean, e: boolean) => { saveConsent(a, e); setOpen(false); setDetail(false); };
  // Room for the sticky action bar on property pages.
  const lift = /\/properties\/[^/]+\/?$/.test(path) ? "bottom-20 lg:bottom-4" : "bottom-3 md:bottom-4";
  return (
    <>
      {choice?.analytics && PLAUSIBLE_DOMAIN && <Script src={PLAUSIBLE_SRC} data-domain={PLAUSIBLE_DOMAIN} strategy="lazyOnload" />}
      {visible && (
        <section aria-label={_("Cookie preferences")} className={cn("fade-in fixed inset-x-3 z-40 rounded-brand border border-line bg-white p-3.5 shadow-[0_4px_24px_rgb(31_34_62/.12)] md:p-4", detail ? "md:left-4 md:right-auto md:max-w-md" : "md:left-4 md:right-4 md:flex md:items-center md:justify-between md:gap-6 xl:mx-auto xl:max-w-5xl", lift)}>
          <p className="text-[15px] leading-snug">
            {detail ? _("Choose what you allow. Essential cookies keep the site working and remember this choice.") : _("May we count visits anonymously and show maps and videos from other companies?")}{" "}
            {cookieHref && <a href={cookieHref} className="link font-medium">{_("Cookie policy")}</a>}
          </p>
          {detail && (
            <div className="mt-3 space-y-1 border-y border-line py-2">
              {([[_("Statistics: which pages people find useful"), analytics, setAnalytics], [_("Embedded videos and external maps"), embeds, setEmbeds]] as const).map(([label, on, set]) => (
                <label key={label} className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]"><input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} className="size-5 accent-primary" />{label}</label>
              ))}
            </div>
          )}
          <div className={cn("mt-3 flex flex-wrap gap-2 md:shrink-0", !detail && "md:mt-0")}>
            <Button size="sm" variant="outline" className="flex-1" onClick={() => done(false, false)}>{_("Reject")}</Button>
            <Button size="sm" variant="outline" className="flex-1" onClick={() => done(true, true)}>{_("Accept all")}</Button>
            {detail ? <Button size="sm" className="w-full" onClick={() => done(analytics, embeds)}>{_("Save my choice")}</Button>
              : <Button size="sm" variant="ghost" className="flex-1" onClick={() => setDetail(true)}>{_("Choose")}</Button>}
          </div>
        </section>
      )}
    </>
  );
}

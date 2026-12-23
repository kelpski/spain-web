"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, ChevronDown, Globe } from "lucide-react";
import { DropdownMenu as M } from "radix-ui";
import { useSay } from "./words";
import { LANGUAGES } from "@/lib/i18n/say";
import { cn } from "@/lib/cn";

/** The same page in another language: only the first part of the address differs. */
const usePages = (locales: string[]) => { const rest = usePathname().replace(/^\/s\/[a-z]+/, "").replace(/^\/[a-z]{2}(?=\/|$)/, "") || "/"; return locales.filter((l) => LANGUAGES[l]).map((l) => ({ l, name: LANGUAGES[l], href: `/${l}${rest}` })); };

export function LanguageMenu({ lang, locales }: { lang: string; locales: string[] }) {
  const pages = usePages(locales), _ = useSay();
  if (pages.length < 2) return null;
  return (
    <M.Root modal={false}>
      <M.Trigger className="flex min-h-11 items-center gap-1.5 rounded-button px-2 font-medium hover:bg-pale" aria-label={`${lang.toUpperCase()}, ${_("Language")}: ${LANGUAGES[lang]}`}><Globe size={18} strokeWidth={1.75} aria-hidden />{lang.toUpperCase()}<ChevronDown size={16} aria-hidden /></M.Trigger>
      <M.Portal><M.Content align="end" sideOffset={6} className="fade-in z-50 min-w-44 border border-line bg-white p-1.5 shadow-[0_4px_24px_rgb(31_34_62/.12)]">
        {pages.map((p) => <M.Item key={p.l} asChild><Link href={p.href} hrefLang={p.l} lang={p.l} aria-current={p.l === lang ? "true" : undefined} className="flex min-h-11 items-center justify-between gap-4 px-3 outline-none data-highlighted:bg-pale">{p.name}{p.l === lang && <Check size={17} aria-hidden />}</Link></M.Item>)}
      </M.Content></M.Portal>
    </M.Root>
  );
}
export function LanguageLinks({ lang, locales, className }: { lang: string; locales: string[]; className?: string }) {
  const pages = usePages(locales), _ = useSay();
  if (pages.length < 2) return null;
  return <ul aria-label={_("Language")} className={cn("flex flex-wrap gap-x-5", className)}>{pages.map((p) => <li key={p.l}><Link href={p.href} hrefLang={p.l} lang={p.l} aria-current={p.l === lang ? "true" : undefined} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline aria-[current]:font-semibold aria-[current]:underline">{p.name}</Link></li>)}</ul>;
}

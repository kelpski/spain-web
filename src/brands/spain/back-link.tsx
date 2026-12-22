"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";
// In memory: remembers that the visitor came from a search, so "Back to results" can return to the same place on the page.
let lastSearch: string | null = null, steps = 0;
export function RememberSearch() {
  useEffect(() => { lastSearch = location.pathname + location.search; steps = 0; });
  return null;
}
export function BackLink({ lang, label }: { lang: string; label: string }) {
  const router = useRouter();
  useEffect(() => { steps++; }, []);
  return <a href={`/${lang}/properties/`} className="link inline-flex min-h-11 items-center gap-2 text-[15px]" onClick={(e) => { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); if (lastSearch && steps === 1) router.back(); else router.push(lastSearch ?? `/${lang}/properties/`); }}><ArrowLeft size={17} aria-hidden />{label}</a>;
}

"use client";
import { useSearchParams } from "next/navigation";
import { createContext, Suspense, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { parseFilters, toQuery, type Filters } from "@/lib/search";

export const ALL: Filters = { area: [], type: [], condition: [], sort: "newest", page: 1, view: "grid" };
export const ChoiceContext = createContext<{ filters: Filters; change: (patch: Partial<Filters>) => void; replace: (f: Filters) => void } | null>(null);
const listeners = new Set<() => void>();
const subscribe = (f: () => void) => { listeners.add(f); window.addEventListener("popstate", f); return () => { listeners.delete(f); window.removeEventListener("popstate", f); }; };
/** Notices when a link, such as the logo, changes the address. Apart, because reading it here would keep the whole page out of the ready-made HTML. */
function Follow() { const q = useSearchParams().toString(); useEffect(() => { listeners.forEach((l) => l()); }, [q]); return null; }
/** The one filter of the homepage. The map and the bar above the homes both read it and both change it.
 *  It lives in the address, so it is still there after opening a home and going back. */
export function ChoiceProvider({ site, children }: { site: string; children: ReactNode }) {
  const search = useSyncExternalStore(subscribe, () => window.location.search, () => ""), filters: Filters = { ...parseFilters(Object.fromEntries(new URLSearchParams(search)), site), view: "grid" };
  const replace = (f: Filters) => { window.history.replaceState(null, "", window.location.pathname + toQuery(f)); listeners.forEach((l) => l()); }, change = (patch: Partial<Filters>) => replace({ ...filters, page: 1, ...patch });
  return <ChoiceContext value={{ filters, change, replace }}><Suspense><Follow /></Suspense>{children}</ChoiceContext>;
}
export const useChoice = () => { const c = useContext(ChoiceContext); if (!c) throw new Error("ChoiceProvider is missing"); return c; };

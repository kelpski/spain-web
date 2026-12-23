"use client";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { toQuery } from "@/lib/search";
import type { Property } from "@/lib/types";

export type Choice = { region: string; area: string; type: string; max: string; setting: string };
export type Home = Pick<Property, "id" | "region_id" | "area_id" | "price" | "type" | "lifestyle_slugs">;
export type PlaceRef = { id: string; slug: string; name: string };
export const ChoiceContext = createContext<{ choice: Choice; choose: (patch: Partial<Choice>) => void } | null>(null);

/** What the visitor has chosen so far. The map, the search sentence, the home finder and the enquiry form all follow it. */
export function ChoiceProvider({ start, children }: { start: Partial<Choice>; children: ReactNode }) {
  const [choice, set] = useState<Choice>({ region: "", area: "", type: "", max: "", setting: "", ...start });
  const choose = useCallback((patch: Partial<Choice>) => set((c) => ({ ...c, ...patch })), []);
  return <ChoiceContext value={useMemo(() => ({ choice, choose }), [choice, choose])}>{children}</ChoiceContext>;
}
export const useChoice = () => { const c = useContext(ChoiceContext); if (!c) throw new Error("ChoiceProvider is missing"); return c; };

/** The same rules as the search page, so a count here is always the count there. */
export const matching = <H extends Home>(homes: H[], c: Partial<Choice>, regions: PlaceRef[], areas: PlaceRef[]) => {
  const region = c.region && regions.find((r) => r.slug === c.region)?.id, area = c.area && areas.find((a) => a.slug === c.area)?.id;
  return homes.filter((h) => (area ? h.area_id === area : !region || h.region_id === region) && (!c.type || h.type === c.type) && (!c.max || (h.price != null && Number(h.price) <= Number(c.max))) && (!c.setting || h.lifestyle_slugs.includes(c.setting)));
};
export const searchHref = (lang: string, c: Partial<Choice>) => `/${lang}/properties/${toQuery({ region: c.area ? undefined : c.region || undefined, area: c.area ? [c.area] : [], type: c.type ? [c.type] : [], maxPrice: Number(c.max) || undefined, lifestyle: c.setting || undefined })}`;
export const homesText = (n: number) => (n === 1 ? "1 home" : `${n} homes`);
export const PLURALS: Record<string, string> = { farmhouse: "farmhouses", villa: "villas", "village-house": "village houses", townhouse: "town houses", apartment: "apartments", penthouse: "penthouses", estate: "country estates", "new-development": "new developments", land: "land" };

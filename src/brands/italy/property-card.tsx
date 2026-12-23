import Link from "next/link";
import { Photo } from "@/components/shared/photo";
import { area as m2, hectares, money } from "@/lib/format";
import { dict } from "@/lib/i18n";
import type { Property } from "@/lib/types";

/** Price first, then the home, then one plain line of facts. */
export function PropertyCard({ p, place, lang, sizes, priority, as: H = "h3" }: { p: Property; place: string; lang: string; sizes: string; priority?: boolean; as?: "h2" | "h3" }) {
  const t = dict(lang, "italy").property, tag = p.status === "reserved" ? t.reserved : p.status === "sold" ? t.sold : null;
  const facts = [p.bedrooms != null && t.nBeds(p.bedrooms), p.bathrooms != null && t.nBaths(p.bathrooms), p.living_area != null && m2(p.living_area, lang), p.land_area != null && t.ofLand(hectares(p.land_area, lang))].filter(Boolean);
  return (
    <article className="group relative">
      <div className="relative aspect-[3/2] overflow-hidden bg-pale"><Photo img={p.cover} alt="" sizes={sizes} priority={priority} className="transition-transform duration-500 ease-out group-hover:scale-[1.02]" />
        {tag && <span className="absolute left-0 top-0 bg-primary px-3 py-1.5 text-sm font-semibold text-white">{tag}</span>}</div>
      <div className="border-t-2 border-transparent pt-3.5 transition-colors group-hover:border-action">
        <p className="flex flex-wrap items-baseline justify-between gap-x-4"><span className="it-head text-[1.75rem] leading-none">{p.price ? money(p.price, p.currency, lang) : t.onRequest}</span><span className="text-[15px] text-muted">{place}</span></p>
        <H className="mt-2 text-[1.0625rem] font-semibold leading-snug"><Link href={`/${lang}/properties/${p.slug}/`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-primary">{p.title}</Link></H>
        {facts.length > 0 && <p className="mt-1 text-[15px] text-muted">{facts.join(", ")}</p>}
      </div>
    </article>
  );
}
export const GRID = "grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-10 lg:gap-y-16";
export const CARD_SIZES = "(min-width: 1440px) 410px, (min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw";

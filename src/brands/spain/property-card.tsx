import Link from "next/link";
import { Bath, BedDouble, Maximize } from "lucide-react";
import { Photo } from "@/components/shared/photo";
import { dict } from "@/lib/i18n";
import { area as m2, money } from "@/lib/format";
import type { Property } from "@/lib/types";

const Tag = ({ children, tone }: { children: React.ReactNode; tone: "accent" | "plain" }) => <span className={`rounded-md px-2.5 py-1 text-sm font-semibold ${tone === "accent" ? "bg-accent text-ink" : "bg-white text-ink"}`}>{children}</span>;

export function PropertyCard({ p, place, lang, sizes, priority, as: H = "h3" }: { p: Property; place: string; lang: string; sizes: string; priority?: boolean; as?: "h2" | "h3" }) {
  const t = dict(lang).property;
  const spec = (Icon: typeof Bath, value: string | number, label: string) => <li className="flex items-center gap-1.5"><Icon size={18} strokeWidth={1.5} className="text-primary" aria-hidden /><span>{value}<span className="sr-only"> {label}</span></span></li>;
  return (
    <article className="group relative">
      <div className="relative aspect-[4/3] overflow-hidden rounded-brand bg-pale">
        <Photo img={p.cover} alt="" sizes={sizes} priority={priority} className="transition-transform duration-350 ease-out group-hover:scale-[1.025]" />
        <div className="absolute left-3 top-3 flex gap-2">
          {p.is_featured && <Tag tone="accent">{t.featured}</Tag>}
          {p.status === "reserved" && <Tag tone="plain">{t.reserved}</Tag>}
          {p.status === "sold" && <Tag tone="plain">{t.sold}</Tag>}
        </div>
      </div>
      <div className="pt-4">
        <div className="flex items-baseline justify-between gap-4 text-[15px]"><p className="text-muted">{place}</p><p className="whitespace-nowrap text-lg font-bold text-primary">{p.price ? money(p.price, p.currency) : t.onRequest}</p></div>
        <H className="mt-0.5 text-[1.1875rem] font-bold leading-snug tracking-[-0.015em] md:text-[1.3125rem]">
          <Link href={`/${lang}/properties/${p.slug}/`} className="underline-offset-4 after:absolute after:inset-0 after:rounded-brand group-hover:underline focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-4 focus-visible:after:outline-primary">{p.title}</Link>
        </H>
        <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
          {p.bedrooms != null && spec(BedDouble, p.bedrooms, p.bedrooms === 1 ? t.bed : t.beds)}
          {p.bathrooms != null && spec(Bath, p.bathrooms, p.bathrooms === 1 ? t.bath : t.baths)}
          {p.living_area != null && spec(Maximize, m2(p.living_area), "living area")}
        </ul>
      </div>
    </article>
  );
}
export const GRID = "grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-14";
export const CARD_SIZES = "(min-width: 1440px) 416px, (min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw";

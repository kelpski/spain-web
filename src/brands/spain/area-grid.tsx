import Link from "next/link";
import { Photo } from "@/components/shared/photo";
import { dict } from "@/lib/i18n";
import type { Area } from "@/lib/types";

const SPANS = ["lg:col-span-7", "lg:col-span-5", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4", "lg:col-span-3", "lg:col-span-5", "lg:col-span-4"];
const TALL = ["lg:h-[30rem]", "lg:h-[30rem]", "lg:h-80", "lg:h-80", "lg:h-80", "lg:h-96", "lg:h-96", "lg:h-96"];
export function AreaGrid({ areas, lang, region }: { areas: (Area & { count: number })[]; lang: string; region: (id: string) => string }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-12 lg:gap-x-6 lg:gap-y-10">
      {areas.map((a, i) => (
        <li key={a.id} className={`group relative ${i % 5 === 0 ? "max-lg:col-span-2" : ""} ${areas.length >= 5 ? SPANS[i % 8] : "lg:col-span-6"}`}>
          <div className={`relative overflow-hidden rounded-brand bg-pale ${i % 5 === 0 ? "h-64" : "h-48"} ${TALL[i % 8]}`}><Photo img={a.hero} alt="" sizes="(min-width: 1024px) 50vw, 100vw" className="transition-transform duration-350 ease-out group-hover:scale-[1.02]" /></div>
          <div className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4">
            <h3 className="text-lg font-bold tracking-[-0.015em] md:text-[1.375rem]"><Link href={`/${lang}/${region(a.region_id)}/${a.slug}/`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{a.name}</Link></h3>
            {a.count > 0 && <p className="text-[15px] text-muted">{dict(lang).areas.homes(a.count)}</p>}
          </div>
          {a.summary && <p className="mt-0.5 text-[15px] text-muted max-lg:hidden">{a.summary}</p>}
        </li>
      ))}
    </ul>
  );
}

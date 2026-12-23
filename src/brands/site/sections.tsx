import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { Credit } from "@/components/shared/bits";
import { SocialIcon } from "@/components/shared/icons";
import { Photo } from "@/components/shared/photo";
import { TrackedLink } from "@/components/shared/tracked-link";
import { Button } from "@/components/ui/button";
import { readingMinutes, waLink } from "@/lib/format";
import { dict } from "@/lib/i18n";
import { say } from "@/lib/i18n/server";
import type { Area, Guide, Img, Settings } from "@/lib/types";
import { EnquiryForm } from "@/components/shared/enquiry-form";

/** A reading list: the title does the work, the photograph stays small. */
export function GuideCards({ guides, categories, lang }: { guides: Guide[]; categories: { id: string; name: string }[]; lang: string }) {
  const t = dict(lang).guides, _ = say(lang);
  return (
    <ul className="border-t border-line">{guides.map((g) => (
      <li key={g.id} className="group relative grid grid-cols-[1fr_6.5rem] items-center gap-x-5 border-b border-line py-6 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_12rem] md:gap-x-10 md:py-8">
        <div><h3 className="t-sub"><Link href={`/${lang}/blog/${g.slug}/`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{g.title}</Link></h3><p className="mt-1.5 text-[15px] text-muted">{[_(categories.find((c) => c.id === g.category_id)?.name ?? ""), t.read(readingMinutes(g.body))].filter(Boolean).join(", ")}</p></div>
        <p className="text-muted max-md:order-last max-md:col-span-2 max-md:mt-3">{g.excerpt}</p>
        <div className="relative aspect-[4/3] overflow-hidden bg-pale"><Photo img={g.cover} alt="" sizes="(min-width: 768px) 12rem, 7rem" /></div>
      </li>))}</ul>
  );
}
export function EnquirySection({ site, content, lang, areas, privacyHref, region }: { site: string; content: { heading: string; text: string; image?: Img | null }; lang: string; areas: { slug: string; name: string }[]; privacyHref: string | null; region?: string }) {
  return (
    <section id="enquire" className="scroll-mt-20 bg-pale"><div className="wrap section grid gap-x-16 gap-y-8 lg:grid-cols-12">
      <div className="lg:col-span-5"><h2 className="t-section">{content.heading}</h2><p className="t-body mt-4 max-w-md text-muted">{content.text}</p>
        {content.image && <div className="relative mt-10 aspect-[4/3] overflow-hidden max-lg:hidden"><Photo img={content.image} sizes="38vw" /><Credit text={content.image.credit} /></div>}</div>
      <div className="bg-white p-5 md:p-10 lg:col-span-7"><EnquiryForm site={site} type="requirements" lang={lang} cta={say(lang)("Send")} areas={areas.map((a) => ({ slug: a.slug, name: a.name }))} region={region} privacyHref={privacyHref} /></div>
    </div></section>
  );
}
/** Shown only when there is a person or a way to reach one. */
export function ContactPerson({ settings, heading, lang }: { settings: Settings; heading: string; lang: string }) {
  const c = settings.contact, _ = say(lang), row = "inline-flex min-h-11 items-center gap-3 font-semibold underline-offset-4 hover:underline";
  if (!c.person_name && !c.email && !c.phone && !c.whatsapp) return null;
  return (
    <section className="on-dark bg-primary text-white"><div className="wrap grid gap-x-16 lg:grid-cols-12">
      {c.person_photo && <div className="relative aspect-square w-full overflow-hidden max-lg:-mx-5 max-lg:w-[calc(100%+2.5rem)] md:max-lg:mx-0 md:max-lg:mt-14 md:max-lg:w-96 lg:col-span-5 lg:aspect-auto lg:min-h-[34rem]"><Photo img={c.person_photo} alt={c.person_name} sizes="(min-width: 1024px) 40vw, 100vw" /></div>}
      <div className={`py-14 md:py-24 ${c.person_photo ? "lg:col-span-7" : "lg:col-span-8"}`}><h2 className="t-section">{heading}</h2>
        {c.person_name && <><p className="t-sub mt-8">{c.person_name}</p>{c.person_role && <p className="text-white/85">{_(c.person_role)}</p>}</>}{c.person_bio && <p className="mt-4 max-w-xl text-lg">{_(c.person_bio)}</p>}
        <ul className="mt-6 flex flex-wrap gap-x-10">
          {c.email && <li><a className={row} href={`mailto:${c.email}`}><Mail size={20} strokeWidth={1.6} aria-hidden />{c.email}</a></li>}
          {c.phone && <li><TrackedLink event="Telephone" className={row} href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}><Phone size={20} strokeWidth={1.6} aria-hidden />{c.phone}</TrackedLink></li>}
          {c.whatsapp && c.whatsapp !== c.phone && <li><TrackedLink event="WhatsApp" detail={{ place: "contact" }} className={row} href={waLink(c.whatsapp)} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} strokeWidth={1.6} aria-hidden />{c.whatsapp}</TrackedLink></li>}
          {settings.social.accounts?.map((s) => <li key={s.url}><a className={row} href={s.url} target="_blank" rel="noopener noreferrer"><SocialIcon url={s.url} />{s.label}</a></li>)}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">{c.whatsapp && <Button asChild><TrackedLink event="WhatsApp" detail={{ place: "contact" }} href={waLink(c.whatsapp)} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} strokeWidth={1.75} aria-hidden />{_("Message on WhatsApp")}</TrackedLink></Button>}<Button asChild variant="light"><Link href={`/${lang}/contact-us/`}>{_("Write a message")}</Link></Button></div></div>
    </div></section>
  );
}
export function Faqs({ items, heading, lang = "en" }: { items: { id: string; question: string; answer: string }[]; heading?: string; lang?: string }) {
  if (!items.length) return null;
  return <section className="section"><div className="wrap max-w-5xl"><h2 className="t-section">{heading ?? say(lang)("Questions people ask")}</h2><div className="mt-8 border-t border-line">{items.map((f) => <details key={f.id} className="group border-b border-line"><summary className="it-head flex min-h-16 list-none items-center justify-between gap-6 py-4 text-[1.5rem] leading-tight [&::-webkit-details-marker]:hidden">{f.question}<span aria-hidden className="text-3xl font-normal transition-transform group-open:rotate-45">+</span></summary><p className="max-w-[68ch] whitespace-pre-line pb-6 text-muted">{f.answer}</p></details>)}</div></div></section>;
}
export function PageHero({ title, intro, image, children }: { title: string; intro?: string; image?: Img | null; children?: React.ReactNode }) {
  return (
    <div className={`bg-pale ${image ? "" : "mb-10 md:mb-16"}`}><div className="mx-auto grid max-w-[90rem] lg:grid-cols-12">
      <div className={`px-5 pb-10 pt-6 md:px-10 md:pb-16 md:pt-8 min-[75rem]:pl-16 ${image ? "lg:col-span-7 lg:pb-24" : "lg:col-span-10"}`}>{children}<h1 className="t-page mt-8 md:mt-14">{title}</h1>{intro && <p className="t-body mt-5 max-w-xl whitespace-pre-line text-muted">{intro}</p>}</div>
      {image && <div className="relative h-72 overflow-hidden md:h-96 lg:col-span-5 lg:h-auto"><Photo img={image} priority sizes="(min-width: 1024px) 42vw, 100vw" /><Credit text={image.credit} /></div>}
    </div></div>
  );
}
/** Areas as a list with their own outline as the mark, not as a wall of photographs. */
export function AreaList({ areas, lang, region, outlines }: { areas: (Area & { count: number })[]; lang: string; region: (id: string) => string; outlines: Record<string, { d: string; box: number[] }> }) {
  return (
    <ul className="grid gap-x-10 border-t border-line md:grid-cols-2">{areas.map((a) => { const o = outlines[a.id]; return (
      <li key={a.id} className="group relative flex items-center gap-5 border-b border-line py-5">
        <span className="grid size-20 shrink-0 place-items-center" aria-hidden>{o && <svg viewBox={o.box.join(" ")} className="max-h-full w-full fill-(--m-land) transition-colors duration-300 group-hover:fill-action" style={{ aspectRatio: `${o.box[2]} / ${o.box[3]}` }}><path d={o.d} /></svg>}</span>
        <div><h3 className="t-sub"><Link href={`/${lang}/${region(a.region_id)}/${a.slug}/`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{a.name}</Link></h3><p className="mt-1 text-[15px] leading-snug text-muted">{a.summary}</p>{a.count > 0 && <p className="mt-1 text-[15px] font-semibold">{dict(lang).areas.homes(a.count)}</p>}</div>
      </li>); })}</ul>
  );
}

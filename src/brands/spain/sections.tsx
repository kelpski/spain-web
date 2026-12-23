import Link from "next/link";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Credit } from "@/components/shared/bits";
import { EnquiryForm } from "@/components/shared/enquiry-form";
import { Photo } from "@/components/shared/photo";
import { TrackedLink } from "@/components/shared/tracked-link";
import { date, readingMinutes, waLink } from "@/lib/format";
import { dict } from "@/lib/i18n";
import type { Guide, Img, Lifestyle, Settings } from "@/lib/types";
import { InstagramIcon } from "@/components/shared/icons";

export function LifestyleRow({ items, lang, heading, region }: { items: Lifestyle[]; lang: string; heading: string; region?: string }) {
  if (!items.length) return null;
  return (
    <section className="section pt-0"><div className="wrap">
      <h2 className="t-section max-w-[16ch]">{heading}</h2>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2 md:mt-12 lg:grid-cols-4 lg:gap-4">
        {items.map((l) => (
          <li key={l.id} className="group relative flex h-52 items-end overflow-hidden rounded-brand bg-primary text-white sm:h-80 lg:h-[27rem]">
            {l.image && <Photo img={l.image} alt="" sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="transition-transform duration-350 group-hover:scale-[1.02]" />}
            <div className="relative w-full bg-linear-to-t from-ink/85 via-ink/55 to-transparent p-5 pt-16">
              <h3 className="text-xl font-bold tracking-[-0.015em]"><Link href={`/${lang}/properties/?${region ? `region=${region}&` : ""}lifestyle=${l.slug}`} className="after:absolute after:inset-0 underline-offset-4 group-hover:underline focus-visible:outline-none focus-visible:after:rounded-brand focus-visible:after:outline-3 focus-visible:after:-outline-offset-4 focus-visible:after:outline-accent">{l.name}</Link></h3>
              <p className="mt-1 text-[15px] leading-snug text-white/95">{l.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </div></section>
  );
}

export function GuideCards({ guides, categories, lang }: { guides: Guide[]; categories: { id: string; name: string }[]; lang: string }) {
  const t = dict(lang).guides;
  return (
    <ul className="grid gap-x-8 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
      {guides.map((g) => (
        <li key={g.id} className="group relative">
          <div className="relative aspect-[3/2] overflow-hidden rounded-brand bg-pale"><Photo img={g.cover} alt="" sizes="(min-width: 1024px) 30vw, (min-width: 768px) 46vw, 100vw" /></div>
          <p className="mt-4 text-[15px] text-muted">{[categories.find((c) => c.id === g.category_id)?.name, t.read(readingMinutes(g.body))].filter(Boolean).join(", ")}</p>
          <h3 className="mt-1 text-[1.3125rem] font-bold leading-snug tracking-[-0.015em]"><Link href={`/${lang}/blog/${g.slug}/`} className="underline-offset-4 after:absolute after:inset-0 group-hover:underline">{g.title}</Link></h3>
          <p className="mt-2 text-muted">{g.excerpt}</p>
          <p className="mt-2 text-sm text-muted">{t.updated} <time dateTime={g.updated_at}>{date(g.updated_at)}</time></p>
        </li>
      ))}
    </ul>
  );
}

export function EnquirySection({ content, lang, areas, privacyHref, region }: { content: { heading: string; text: string; image?: Img | null }; lang: string; areas: { slug: string; name: string }[]; privacyHref: string | null; region?: string }) {
  return (
    <section id="enquire" className="scroll-mt-20 bg-sand">
      <div className="mx-auto grid max-w-[90rem] lg:grid-cols-2">
        <div className="relative min-h-64 bg-pale md:min-h-96"><Photo img={content.image} sizes="(min-width: 1024px) 50vw, 100vw" /><Credit text={content.image?.credit} /></div>
        <div className="px-5 py-12 md:px-10 md:py-20 lg:px-16"><h2 className="t-section">{content.heading}</h2><p className="t-body mb-8 mt-4 max-w-xl text-muted">{content.text}</p>
          <EnquiryForm type="requirements" lang={lang} cta="Send my requirements" areas={areas} region={region} privacyHref={privacyHref} /></div>
      </div>
    </section>
  );
}

export function ContactPerson({ settings, heading, lang }: { settings: Settings; heading: string; lang: string }) {
  const c = settings.contact, row = "flex min-h-11 items-center gap-3 font-semibold text-primary underline-offset-4 hover:underline";
  return (
    <section className="section"><div className="wrap grid items-center gap-10 lg:grid-cols-12">
      {c.person_photo && <div className="relative aspect-[4/5] w-full max-w-sm overflow-hidden rounded-brand lg:col-span-4"><Photo img={c.person_photo} alt={c.person_name} sizes="(min-width: 1024px) 30vw, 24rem" /></div>}
      <div className={c.person_photo ? "lg:col-span-7 lg:col-start-6" : "lg:col-span-8"}>
        <h2 className="t-section">{heading}</h2>
        {c.person_name ? <div className="mt-6"><p className="text-xl font-bold">{c.person_name}</p>{c.person_role && <p className="text-muted">{c.person_role}</p>}{c.person_bio && <p className="t-body mt-4 max-w-xl">{c.person_bio}</p>}</div>
          : <p className="t-body mt-5 max-w-xl text-muted">Write to us in English about any home on this site, or about one you haven&apos;t found yet.</p>}
        <ul className="mt-6 grid max-w-xl gap-x-8 sm:grid-cols-2">
          {c.email && <li><a className={row} href={`mailto:${c.email}`}><Mail size={20} strokeWidth={1.6} aria-hidden />{c.email}</a></li>}
          {c.phone && <li><TrackedLink event="Telephone" className={row} href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}><Phone size={20} strokeWidth={1.6} aria-hidden />{c.phone}</TrackedLink></li>}
          {settings.social.accounts?.map((s) => <li key={s.url}><a className={row} href={s.url} target="_blank" rel="noopener noreferrer"><InstagramIcon />{s.label}</a></li>)}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          {c.whatsapp && <Button asChild><TrackedLink event="WhatsApp" detail={{ place: "contact" }} href={waLink(c.whatsapp)} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} strokeWidth={1.75} aria-hidden />Message us on WhatsApp</TrackedLink></Button>}
          <Button asChild variant="outline"><Link href={`/${lang}/contact-us/`}>Send a message</Link></Button>
        </div>
      </div>
    </div></section>
  );
}
export function Faqs({ items, heading = "Frequently asked questions" }: { items: { id: string; question: string; answer: string }[]; heading?: string }) {
  if (!items.length) return null;
  return (
    <section className="section"><div className="wrap grid gap-8 lg:grid-cols-12"><h2 className="t-section lg:col-span-4">{heading}</h2>
      <div className="divide-y divide-line border-y border-line lg:col-span-8">
        {items.map((f) => <details key={f.id} className="group"><summary className="flex min-h-16 list-none items-center justify-between gap-6 py-4 text-lg font-bold [&::-webkit-details-marker]:hidden">{f.question}<span aria-hidden className="text-2xl font-normal text-primary transition-transform group-open:rotate-45">+</span></summary><p className="max-w-[68ch] whitespace-pre-line pb-6 text-muted">{f.answer}</p></details>)}
      </div></div></section>
  );
}
export function PageHero({ title, intro, image, children }: { title: string; intro?: string; image?: Img | null; children?: React.ReactNode }) {
  return (
    <div className="wrap pt-6 md:pt-8">{children}
      <div className={`grid items-end gap-8 pb-10 pt-6 md:pb-14 md:pt-10 ${image ? "lg:grid-cols-2" : ""}`}>
        <div><h1 className="t-page">{title}</h1>{intro && <p className="t-body mt-5 max-w-2xl whitespace-pre-line text-muted">{intro}</p>}</div>
        {image && <div className="relative h-64 overflow-hidden rounded-brand md:h-[26rem]"><Photo img={image} priority sizes="(min-width: 1024px) 45vw, 100vw" /><Credit text={image.credit} /></div>}
      </div>
    </div>
  );
}

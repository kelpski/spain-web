import Link from "next/link";
import { CookieSettingsLink } from "@/components/shared/consent";
import { SocialIcon } from "@/components/shared/icons";
import { LanguageLinks } from "@/components/shared/languages";
import { Newsletter } from "@/components/shared/newsletter";
import { TrackedLink } from "@/components/shared/tracked-link";
import { waLink } from "@/lib/format";
import type { Say } from "@/lib/i18n/say";
import type { Settings } from "@/lib/types";
import { Logo } from "./logo";

export function Footer({ country, lang, locales, _, settings, regions, legal, hasGuides, pages, privacyHref }: { country: string; lang: string; locales: string[]; _: Say; settings: Settings; regions: { name: string; slug: string }[]; legal: { slug: string; title: string }[]; hasGuides: boolean; pages: string[]; privacyHref: string | null }) {
  const sister = country === "Italy" ? "Spain" : "Italy", b = `/${lang}`, { contact: c, social, company, navigation } = settings, cls = "inline-flex min-h-9 items-center underline-offset-4 hover:underline", li = (href: string, label: string) => <li key={href}><Link className={cls} href={b + href}>{label}</Link></li>;
  return (
    <footer className="on-dark bg-primary text-white">
      <section aria-labelledby="news-title" className="border-b border-[#4a4e72]"><div className="wrap grid gap-x-16 gap-y-5 py-10 lg:grid-cols-12 lg:py-12">
        <div className="lg:col-span-5"><h2 id="news-title" className="t-sub">{_("New homes by email")}</h2><p className="mt-2 max-w-md text-white/85">{_("At most one email a week, and only when homes have been added. You can stop at any time.")}</p></div>
        <div className="lg:col-span-7"><Newsletter lang={lang} privacyHref={privacyHref} /></div></div></section>
      <div className="wrap grid gap-x-16 gap-y-10 pb-10 pt-10 lg:grid-cols-12 lg:pt-14">
        <div className="lg:col-span-5"><div className="flex flex-wrap items-end gap-x-9 gap-y-6"><Logo country={country} />
          {navigation.sister_url && <a href={navigation.sister_url} className="border-white/30 opacity-85 transition-opacity hover:opacity-100 sm:border-l sm:pl-9" aria-label={navigation.sister_label || `Buy Property in ${sister}`}><Logo country={sister} /></a>}</div>
          {!!social.accounts?.length && <ul aria-label={_("Follow us")} className="-ml-2.5 mt-7 flex flex-wrap gap-x-1">{social.accounts.map((s) => <li key={s.url}><a href={s.url} aria-label={s.label} title={s.label} target="_blank" rel="noopener noreferrer" className="grid size-11 place-items-center rounded-full transition-colors hover:bg-white/15"><SocialIcon url={s.url} size={22} /></a></li>)}</ul>}</div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 lg:col-span-7">
          <nav aria-label={_("Homes and places")}><ul>{li("/properties/", _("Homes for sale"))}{li("/areas/", _("Locations"))}{regions.map((r) => li(`/${r.slug}/`, r.name))}{pages.includes("sell") && li("/sell/", _("Sell my property"))}</ul></nav>
          <nav aria-label={_("About this website")}><ul>{pages.includes("about") && li("/about-us/", _("About us"))}{pages.includes("how-it-works") && li("/how-it-works/", _("How it works"))}{hasGuides && li("/blog/", _("Blog"))}{li("/contact-us/", _("Contact us"))}</ul></nav>
          {(c.email || c.phone || c.whatsapp) && <ul aria-label={_("Contact details")} className="max-sm:col-span-2">{c.email && <li><a className={`${cls} break-all`} href={`mailto:${c.email}`}>{c.email}</a></li>}{c.phone && <li><TrackedLink event="Telephone" className={cls} href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>{c.phone}</TrackedLink></li>}{c.whatsapp && <li><TrackedLink event="WhatsApp" className={cls} href={waLink(c.whatsapp)}><span>WhatsApp <span className="whitespace-nowrap">{c.whatsapp}</span></span></TrackedLink></li>}</ul>}
        </div>
      </div>
      <div className="wrap border-t border-[#4a4e72] py-5 text-[15px] text-white/85"><LanguageLinks lang={lang} locales={locales} />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1"><p className="mr-auto">© {new Date().getFullYear()} {company.legal_name || `Buy Property in ${country}`}{company.registration && `, ${_("registration {n}", { n: company.registration })}`}{company.address && `, ${company.address}`}</p>
          {legal.map((l) => <Link key={l.slug} className={cls} href={`${b}/${l.slug}/`}>{_(l.title)}</Link>)}<Link className={cls} href={`${b}/photo-credits/`}>{_("Photo and map credits")}</Link><CookieSettingsLink className={cls}>{_("Cookie preferences")}</CookieSettingsLink></div></div>
    </footer>
  );
}

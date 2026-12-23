import Link from "next/link";
import { CookieSettingsLink } from "@/components/shared/consent";
import { TrackedLink } from "@/components/shared/tracked-link";
import { waLink } from "@/lib/format";
import type { Settings } from "@/lib/types";
import { Logo } from "./logo";

export function Footer({ lang, settings, regions, legal, hasGuides, pages }: { lang: string; settings: Settings; regions: { name: string; slug: string }[]; legal: { slug: string; title: string }[]; hasGuides: boolean; pages: string[] }) {
  const b = `/${lang}`, { contact: c, social, company, navigation } = settings, cls = "inline-flex min-h-9 items-center underline-offset-4 hover:underline", li = (href: string, label: string) => <li key={href}><Link className={cls} href={b + href}>{label}</Link></li>;
  const contact = c.email || c.phone || c.whatsapp || social.accounts?.length;
  return (
    <footer className="on-dark border-t border-[#4a4e72] bg-primary text-white">
      <div className="wrap grid gap-x-16 gap-y-10 pb-10 pt-14 lg:grid-cols-12 lg:pt-20">
        <div className="lg:col-span-5"><Logo className="text-[1.375rem]! [&>span]:text-[3.25rem]!" /></div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-3 lg:col-span-7">
          <nav aria-label="Homes and places"><ul>{li("/properties/", "Homes for sale")}{li("/areas/", "All areas")}{regions.map((r) => li(`/${r.slug}/`, r.name))}{hasGuides && li("/blog/", "Guides")}</ul></nav>
          <nav aria-label="About this website"><ul>{pages.includes("how-it-works") && li("/how-it-works/", "How it works")}{pages.includes("about") && li("/about-us/", "About us")}{pages.includes("sell") && li("/sell/", "Sell a home")}{li("/contact-us/", "Contact")}</ul></nav>
          {contact ? <ul aria-label="Contact details" className="max-lg:col-span-2">{c.email && <li><a className={`${cls} break-all`} href={`mailto:${c.email}`}>{c.email}</a></li>}{c.phone && <li><TrackedLink event="Telephone" className={cls} href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>{c.phone}</TrackedLink></li>}{c.whatsapp && <li><TrackedLink event="WhatsApp" className={cls} href={waLink(c.whatsapp)}><span>WhatsApp <span className="whitespace-nowrap">{c.whatsapp}</span></span></TrackedLink></li>}{social.accounts?.map((s) => <li key={s.url}><a className={cls} href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}</ul> : null}
        </div>
      </div>
      <div className="wrap flex flex-wrap items-center gap-x-6 gap-y-1 border-t border-[#4a4e72] py-6 text-[15px] text-white/85">
        <p className="mr-auto">© {new Date().getFullYear()} {company.legal_name || "Buy Property in Italy"}{company.registration && `, registration ${company.registration}`}{company.address && `, ${company.address}`}</p>
        {legal.map((l) => <Link key={l.slug} className={cls} href={`${b}/${l.slug}/`}>{l.title}</Link>)}<Link className={cls} href={`${b}/photo-credits/`}>Photo and map credits</Link><CookieSettingsLink className={cls}>Cookie preferences</CookieSettingsLink>
        {navigation.sister_url && <a className={cls} href={navigation.sister_url}>{navigation.sister_label}</a>}
      </div>
    </footer>
  );
}

import Link from "next/link";
import { CookieSettingsLink } from "@/components/shared/consent";
import { TrackedLink } from "@/components/shared/tracked-link";
import { waLink } from "@/lib/format";
import type { Settings } from "@/lib/types";
import { Logo } from "./logo";

const Col = ({ title, children }: { title: string; children: React.ReactNode }) => <div><h2 className="mb-3 text-[15px] font-bold">{title}</h2><ul className="space-y-0.5 text-[15px]">{children}</ul></div>;
export function Footer({ lang, settings, regions, legal, hasGuides }: { lang: string; settings: Settings; regions: { name: string; slug: string }[]; legal: { slug: string; title: string }[]; hasGuides: boolean }) {
  const b = `/${lang}`, { contact: c, social, company, navigation } = settings;
  const cls = "inline-flex min-h-9 items-center text-white/85 underline-offset-4 hover:text-white hover:underline";
  return (
    <footer className="on-dark bg-primary text-white">
      <div className="wrap pb-10 pt-16 lg:pt-20">
        <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.3fr_1.1fr]">
          <div className="sm:col-span-2 lg:col-span-1"><Logo className="text-2xl" /></div>
          <Col title="Explore">
            <li><Link className={cls} href={`${b}/properties/`}>All properties</Link></li>
            {regions.map((r) => <li key={r.slug}><Link className={cls} href={`${b}/${r.slug}/`}>{r.name}</Link></li>)}
            <li><Link className={cls} href={`${b}/areas/`}>Areas</Link></li>
            {hasGuides && <li><Link className={cls} href={`${b}/blog/`}>Guides</Link></li>}
          </Col>
          <Col title="Company">
            <li><Link className={cls} href={`${b}/about-us/`}>About us</Link></li>
            <li><Link className={cls} href={`${b}/how-it-works/`}>How it works</Link></li>
            <li><Link className={cls} href={`${b}/sell/`}>Sell my property</Link></li>
            <li><Link className={cls} href={`${b}/contact-us/`}>Contact</Link></li>
          </Col>
          <Col title="Contact">
            {c.email && <li><a className={cls} href={`mailto:${c.email}`}>{c.email}</a></li>}
            {c.phone && <li><TrackedLink event="Telephone" className={cls} href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>{c.phone}</TrackedLink></li>}
            {c.whatsapp && <li><TrackedLink event="WhatsApp" className={cls} href={waLink(c.whatsapp)}>WhatsApp</TrackedLink></li>}
            {social.accounts?.map((s) => <li key={s.url}><a className={cls} href={s.url} target="_blank" rel="noopener noreferrer">Instagram: {s.label}</a></li>)}
          </Col>
          <Col title="Legal">
            {legal.map((l) => <li key={l.slug}><Link className={cls} href={`${b}/${l.slug}/`}>{l.title}</Link></li>)}
            <li><Link className={cls} href={`${b}/photo-credits/`}>Photo credits</Link></li>
            <li><CookieSettingsLink className={cls}>Cookie preferences</CookieSettingsLink></li>
          </Col>
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-white/20 pt-6 text-sm text-white/85">
          <p>© {new Date().getFullYear()} {company.legal_name || "Buy Property in Spain"}{company.registration && `, registration ${company.registration}`}{company.address && `, ${company.address}`}</p>
          {navigation.sister_url && <a className="hover:underline" href={navigation.sister_url}>{navigation.sister_label}</a>}
        </div>
      </div>
    </footer>
  );
}

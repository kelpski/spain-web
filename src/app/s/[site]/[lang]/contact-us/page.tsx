import { Mail, MessageCircle, Phone } from "lucide-react";
import { anySite, brand } from "@/brands";
import { SocialIcon } from "@/components/shared/icons";
import { Breadcrumbs } from "@/components/shared/bits";
import { EnquiryForm } from "@/components/shared/enquiry-form";
import { Photo } from "@/components/shared/photo";
import { TrackedLink } from "@/components/shared/tracked-link";
import { meta, type Params } from "@/lib/context";
import { withDefaults } from "@/lib/content-schema";
import { getPage } from "@/lib/data";
import { waLink } from "@/lib/format";

export async function generateMetadata({ params }: Params) {
  const c = await anySite(params), p = await getPage(c.site.id, "contact");
  return meta(c, "/contact-us/", { title: c._("Contact us"), description: c.words(withDefaults("contact", p?.content, c.site.id)).main.intro, seo: p?.seo });
}
export default async function Contact({ params }: Params) {
  const c = await anySite(params), p = await getPage(c.site.id, "contact"), m = c.words(withDefaults("contact", p?.content, c.site.id)).main;
  const B = brand(c.site.id), { contact: k, social, company } = c.site.settings, row = "flex min-h-12 items-center gap-3 font-semibold text-primary underline-offset-4 hover:underline";
  return (
    <>
      <B.PageHero title={m.headline} intro={m.intro}><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: c._("Contact"), href: `${c.base}/contact-us/` }]} /></B.PageHero>
      <section className="wrap grid gap-12 pb-[clamp(3.5rem,8.5vw,7.5rem)] lg:grid-cols-12">
        <div className="lg:col-span-7"><EnquiryForm site={c.site.id} type="contact" lang={c.lang} cta={c._("Send message")} privacyHref={c.privacyHref} /></div>
        {(k.person_name || k.email || k.phone || k.whatsapp || company.legal_name || !!social.accounts?.length) && <aside className="h-fit rounded-brand bg-sand p-6 md:p-8 lg:col-span-4 lg:col-start-9">
          {k.person_name && <div className="mb-5 flex items-center gap-4">{k.person_photo && <div className="relative size-20 shrink-0 overflow-hidden rounded-brand"><Photo img={k.person_photo} alt="" sizes="80px" /></div>}<div><p className="text-lg font-bold">{k.person_name}</p><p className="text-muted">{c._(k.person_role ?? "")}</p></div></div>}
          <ul>
            {k.email && <li><a className={row} href={`mailto:${k.email}`}><Mail size={20} strokeWidth={1.6} aria-hidden /><span className="break-all">{k.email}</span></a></li>}
            {k.phone && <li><TrackedLink event="Telephone" className={row} href={`tel:${k.phone.replace(/[^\d+]/g, "")}`}><Phone size={20} strokeWidth={1.6} aria-hidden />{k.phone}</TrackedLink></li>}
            {k.whatsapp && <li><TrackedLink event="WhatsApp" className={row} href={waLink(k.whatsapp)} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} strokeWidth={1.6} aria-hidden />WhatsApp</TrackedLink></li>}
            {social.accounts?.map((s) => <li key={s.url}><a className={row} href={s.url} target="_blank" rel="noopener noreferrer"><SocialIcon url={s.url} />{s.label}</a></li>)}
          </ul>
          {company.legal_name && <address className="mt-5 border-t border-ink/15 pt-5 not-italic text-muted">{company.legal_name}{company.registration && <><br />{c._("Registration {n}", { n: company.registration })}</>}{company.address && <><br />{company.address}</>}</address>}
        </aside>}
      </section>
    </>
  );
}

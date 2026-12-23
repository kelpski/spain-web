import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, MessageCircle, Rotate3d } from "lucide-react";
import { BackLink } from "@/components/shared/back-link";
import { Gallery } from "@/components/shared/gallery";
import { spain } from "@/brands/spain/guard";
import { IslandMark } from "@/brands/spain/island";
import { SpainMark } from "@/brands/spain/spain-dots";
import { LocationMap, PropertyView, Share, StickyActions, StickyCard, Video } from "@/components/shared/property-actions";
import { PropertyCard } from "@/brands/spain/property-card";
import { Breadcrumbs, JsonLd, Prose } from "@/components/shared/bits";
import { EnquiryForm } from "@/components/shared/enquiry-form";
import { Photo } from "@/components/shared/photo";
import { TrackedLink } from "@/components/shared/tracked-link";
import { Button } from "@/components/ui/button";
import { meta, type Params } from "@/lib/context";
import { getAreas, getFeatures, getProperty, getPublicAreas, getRegions, getSimilar } from "@/lib/data";
import { mediaUrl } from "@/lib/env";
import { area as m2, clip, money, plainText, propertyWhatsApp, waLink } from "@/lib/format";
import { CONDITIONS, TYPES } from "@/lib/options";

type P = Params<{ slug: string }>;
export const generateStaticParams = () => [];
export async function generateMetadata({ params }: P) {
  if ((await params).site === "italy") return (await import("@/brands/italy/pages/property")).generateMetadata({ params });
  const { slug } = await params, c = await spain(params), found = await getProperty(c.site.id, slug);
  if (!found) notFound();
  const { property: p } = found, area = (await getAreas(c.site.id)).find((a) => a.id === p.area_id)?.name;
  return meta(c, `/properties/${p.slug}/`, { title: `${p.title}${area && !p.title.includes(area) ? `, ${area}` : ""}`, description: clip(plainText(p.description), 155), seo: p.seo, image: p.cover, index: p.status !== "sold" });
}
const H2 = ({ children }: { children: React.ReactNode }) => <h2 className="t-sub mb-5 !text-[1.625rem]">{children}</h2>;
export default async function PropertyPage({ params }: P) {
  if ((await params).site === "italy") return (await import("@/brands/italy/pages/property")).default({ params });
  const { slug } = await params, c = await spain(params), site = c.site.id, found = await getProperty(site, slug);
  if (!found) notFound();
  const { property: p, photos, media } = found, t = c.t.property;
  const [areas, regions, features, similar, publicAreas] = await Promise.all([getAreas(site), getRegions(site), getFeatures(site), getSimilar(p), getPublicAreas(site)]);
  const a = areas.find((x) => x.id === p.area_id), r = regions.find((x) => x.id === p.region_id), place = [a?.name, r?.name].filter(Boolean).join(", ");
  const url = `${c.site.origin}${c.base}/properties/${p.slug}/`, price = p.price ? money(p.price, p.currency) : t.onRequest, open = p.status === "available" || p.status === "reserved", contact = c.site.settings.contact;
  const text = propertyWhatsApp(p.title, p.reference, url), plans = media.filter((m) => m.kind === "floor_plan" && m.path && m.width).map((m) => ({ path: m.path!, alt: m.title || "Floor plan", width: m.width!, height: m.height! }));
  const other = media.filter((m) => m.kind !== "floor_plan" || !m.width), lat = Number(p.approx_lat ?? a?.lat), lng = Number(p.approx_lng ?? a?.lng);
  const specs = ([
    ["Property type", p.type && TYPES[p.type as keyof typeof TYPES]], ["Condition", p.condition && CONDITIONS[p.condition as keyof typeof CONDITIONS]], ["Living area", p.living_area && m2(p.living_area)], ["Terrace", p.terrace_area && m2(p.terrace_area)],
    ["Land", p.land_area && m2(p.land_area)], ["Bedrooms", p.bedrooms], ["Bathrooms", p.bathrooms], ["Parking spaces", p.parking_spaces || null], ["Floor", p.floor], ["Lift", p.feature_slugs.includes("lift") ? "Yes" : null], ["Year built", p.year_built],
    ["Energy rating", p.energy_rating ?? (p.energy_exempt ? "Exempt" : null)],
  ] as [string, string | number | null][]).filter(([, v]) => v !== null && v !== undefined && v !== "");
  const costs = ([["Community fees", p.community_fees && `${money(p.community_fees, p.currency)} per year`], ["Property tax (IBI)", p.property_tax && `${money(p.property_tax, p.currency)} per year`], ["Other", p.other_costs]] as [string, string | null][]).filter(([, v]) => v);
  const block = "border-t border-line py-10 md:py-12";
  return (
    <div className={open ? "max-lg:pb-16" : ""}>
      <PropertyView reference={p.reference} />
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 pb-2 pt-2 md:pt-4"><BackLink lang={c.lang} label={t.back} /><Share title={p.title} url={url} label={t.share} copied={t.copied} /></div>
      <div className="mx-auto max-w-[90rem] md:px-10 min-[1200px]:px-16"><Gallery photos={photos} plans={plans} title={p.title} allLabel={t.photos(photos.length)} /></div>
      <div className="wrap grid gap-x-16 pt-7 md:pt-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div>
          <Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: "Properties", href: `${c.base}/properties/` }, ...(a && publicAreas.some((x) => x.id === a.id) ? [{ name: a.name, href: `${c.base}/${r?.slug}/${a.slug}/` }] : []), { name: p.title, href: `${c.base}/properties/${p.slug}/` }]} />
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[15px] text-muted"><span>{place}</span><span>{t.reference} {p.reference}</span>{p.status !== "available" && <span className={`rounded-md px-2.5 py-1 font-semibold ${p.status === "reserved" ? "bg-accent text-ink" : "bg-ink text-white"}`}>{p.status === "reserved" ? t.reserved : p.status === "sold" ? t.sold : p.status}</span>}</div>
          <h1 className="t-page mt-2 !text-[clamp(2rem,3.6vw,3.25rem)]">{p.title}</h1>
          <p className="mt-4 text-[1.75rem] font-bold tracking-[-0.02em] text-primary md:text-[2rem]">{price}</p>
          {p.status === "sold" && <p className="mt-5 rounded-brand bg-pale p-5 font-semibold">{t.soldNote} <a href="#similar" className="link">See similar homes</a></p>}
          {p.status === "reserved" && <p className="mt-5 rounded-brand bg-sand p-5">{t.reservedNote}</p>}
          <section className="py-10 md:py-12" aria-label={t.specs}><dl className="grid grid-cols-2 gap-x-8 sm:grid-cols-3">{specs.map(([k, v]) => <div key={k} className="border-t border-line py-3.5"><dt className="text-[15px] text-muted">{k}</dt><dd className="text-lg font-bold">{v}</dd></div>)}</dl></section>
          <section className={block}><H2>{t.about}</H2><Prose html={p.description} /></section>
          {p.feature_slugs.length > 0 && <section className={block}><H2>{t.features}</H2><ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2">{features.filter((f) => p.feature_slugs.includes(f.slug)).map((f) => <li key={f.slug} className="flex gap-3"><span aria-hidden className="mt-[.7em] h-px w-4 shrink-0 bg-primary" />{f.name}</li>)}</ul></section>}
          {costs.length > 0 && <section className={block}><H2>{t.costs}</H2><dl className="max-w-xl divide-y divide-line">{costs.map(([k, v]) => <div key={k} className="flex justify-between gap-6 py-3"><dt className="text-muted">{k}</dt><dd className="text-right font-semibold">{v}</dd></div>)}</dl><p className="mt-3 text-sm text-muted">Figures from the agency. Ask for the latest bills before you decide.</p></section>}
          {other.length > 0 && <section className={block}><H2>{t.media}</H2><div className="space-y-4">{other.map((m) => m.kind === "video" ? <Video key={m.id} url={m.url!} title={m.title} /> : <a key={m.id} href={m.url ?? mediaUrl(m.path!)} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center gap-3 rounded-brand border border-line px-4 font-semibold text-primary hover:border-primary">{m.kind === "tour" ? <Rotate3d size={20} strokeWidth={1.6} aria-hidden /> : <FileText size={20} strokeWidth={1.6} aria-hidden />}{m.title || (m.kind === "tour" ? "Take the virtual tour" : "Open the document")}</a>)}</div></section>}
          {(lat || p.nearby.length > 0) && <section className={block}><H2>{t.location}</H2>{lat && lng ? <><LocationMap lat={lat} lng={lng}>{r?.slug === "mallorca" ? <IslandMark lat={lat} lng={lng} /> : <SpainMark lat={lat} lng={lng} />}</LocationMap><p className="mt-3 text-[15px] text-muted">{t.approx}</p></> : null}
            {p.nearby.length > 0 && <><h3 className="mt-8 text-lg font-bold">{t.nearby}</h3><ul className="mt-2 divide-y divide-line">{p.nearby.map((n) => <li key={n.name} className="flex justify-between gap-6 py-3"><span><span className="font-semibold">{n.name}</span> <span className="text-muted">{n.kind}</span></span><span className="text-muted">{n.distance}</span></li>)}</ul></>}</section>}
        </div>
        {open && (
          <StickyCard id="enquire" className="mb-16 h-fit scroll-mt-20 rounded-brand border border-line p-5 md:p-6 lg:sticky lg:mb-20">
            {contact.person_name && <div className="mb-5 flex items-center gap-4">{contact.person_photo && <div className="relative size-16 shrink-0 overflow-hidden rounded-brand"><Photo img={contact.person_photo} alt="" sizes="64px" /></div>}<div><p className="font-bold">{contact.person_name}</p><p className="text-[15px] text-muted">{contact.person_role}</p></div></div>}
            <h2 className="text-xl font-bold tracking-[-0.015em]">{t.enquire}</h2><p className="mb-4 text-[15px] text-muted">{t.reference} {p.reference}</p>
            {contact.whatsapp && <Button asChild variant="outline" className="mb-5 w-full max-lg:hidden"><TrackedLink event="WhatsApp" detail={{ reference: p.reference }} href={waLink(contact.whatsapp, text)} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} strokeWidth={1.75} aria-hidden />Ask on WhatsApp</TrackedLink></Button>}
            <EnquiryForm type="property" compact lang={c.lang} cta={t.enquire} propertyId={p.id} privacyHref={c.privacyHref} defaults={{ message: `I'd like to know more about ${p.title} (${p.reference}).` }} />
          </StickyCard>)}
      </div>
      {similar.length > 0 && <section id="similar" className="section scroll-mt-20 bg-pale"><div className="wrap"><h2 className="t-section">{t.similar}</h2><div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 md:mt-12 xl:grid-cols-4">{similar.map((x) => <PropertyCard key={x.id} p={x} lang={c.lang} place={areas.find((y) => y.id === x.area_id)?.name ?? ""} sizes="(min-width: 1280px) 23vw, (min-width: 640px) 46vw, 100vw" />)}</div><div className="mt-12"><Button asChild variant="outline"><Link href={`${c.base}/properties/`}>View all properties</Link></Button></div></div></section>}
      {open && <StickyActions number={contact.whatsapp} text={text} reference={p.reference} label={c.t.enquire} />}
      <JsonLd data={{ "@context": "https://schema.org", "@type": "RealEstateListing", name: p.title, url, datePosted: p.published_at, description: clip(plainText(p.description), 500), image: photos.slice(0, 6).map((x) => mediaUrl(x.path)),
        mainEntity: { "@type": p.type === "apartment" || p.type === "penthouse" ? "Apartment" : p.type === "land" ? "Place" : "House", name: p.title, address: { "@type": "PostalAddress", addressLocality: a?.name, addressRegion: r?.name, addressCountry: "ES" }, ...(p.type !== "land" && { numberOfBedrooms: p.bedrooms ?? undefined, numberOfBathroomsTotal: p.bathrooms ?? undefined, floorSize: p.living_area ? { "@type": "QuantitativeValue", value: Number(p.living_area), unitCode: "MTK" } : undefined }) },
        offers: { "@type": "Offer", availability: { sold: "https://schema.org/SoldOut", reserved: "https://schema.org/LimitedAvailability" }[p.status as string] ?? "https://schema.org/InStock", ...(p.price && { price: Number(p.price), priceCurrency: p.currency }), url } }} />
    </div>
  );
}

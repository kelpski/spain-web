import Link from "next/link";
import { notFound } from "next/navigation";
import { FileText, MessageCircle, Rotate3d } from "lucide-react";
import { BackLink } from "@/components/shared/back-link";
import { Breadcrumbs, JsonLd, Prose } from "@/components/shared/bits";
import { EnquiryForm } from "@/components/shared/enquiry-form";
import { Gallery } from "@/components/shared/gallery";
import { Photo } from "@/components/shared/photo";
import { LocationMap, PropertyView, Share, StickyActions, StickyCard, Video } from "@/components/shared/property-actions";
import { TrackedLink } from "@/components/shared/tracked-link";
import { Button } from "@/components/ui/button";
import { context, meta, type Params } from "@/lib/context";
import { getAreas, getFeatures, getProperty, getPublicAreas, getRegions, getSimilar } from "@/lib/data";
import { mediaUrl } from "@/lib/env";
import { area as m2, clip, hectares, money, plainText, propertyWhatsApp, waLink } from "@/lib/format";
import { centreOf, project } from "@/lib/geo/country";
import { regionShapes } from "@/lib/geo/shapes";
import type { Say } from "@/lib/i18n/say";
import { HEATING, LISTED, ROADS, vocabulary, WATER } from "@/lib/options";
import { PropertyCard } from "../property-card";

type P = Params<{ slug: string }>;
export async function generateMetadata({ params }: P) {
  const { site, lang, slug } = await params, c = await context(site, lang), found = await getProperty(site, slug);
  if (!found) notFound();
  const { property: p } = found, area = (await getAreas(site)).find((a) => a.id === p.area_id)?.name;
  return meta(c, `/properties/${p.slug}/`, { title: `${p.title}${area && !p.title.includes(area) ? `, ${area}` : ""}`, description: clip(plainText(p.description), 155), seo: p.seo, image: p.cover, index: p.status !== "sold" });
}
type Row = [string, string | number | null | undefined | false];
const STATE: Record<string, string> = { restored: "restored", usable: "usable as it is", "to-restore": "to restore", ruin: "ruin" };
const has = (rows: Row[]) => rows.filter(([, v]) => v !== null && v !== undefined && v !== "" && v !== false);
const names = (_: Say, map: Record<string, string>, keys: string[] | null | undefined) => (keys ?? []).map((k) => map[k]).filter(Boolean).map((x) => _(x)).join(", ");
function Rows({ _, title, rows, note }: { _: Say; title: string; rows: Row[]; note?: string | null }) {
  const list = has(rows);
  if (!list.length) return null;
  return <section className="border-t border-line py-10 md:py-12"><h2 className="t-sub">{_(title)}</h2><dl className="mt-4 grid gap-x-12 sm:grid-cols-2">{list.map(([k, v]) => <div key={k} className="flex justify-between gap-6 border-b border-line py-3"><dt className="text-muted">{_(k)}</dt><dd className="text-right font-semibold">{v}</dd></div>)}</dl>{note && <p className="mt-3 text-[15px] text-muted">{_(note)}</p>}</section>;
}
export default async function PropertyPage({ params }: P) {
  const { site, lang, slug } = await params, c = await context(site, lang), found = await getProperty(site, slug);
  if (!found) notFound();
  const { property: p, photos, media } = found, t = c.t.property, { _, lang: l } = c, words = vocabulary(site);
  const [areas, regions, features, similar, publicAreas] = await Promise.all([getAreas(site), getRegions(site), getFeatures(site), getSimilar(p, 3), getPublicAreas(site)]);
  const a = areas.find((x) => x.id === p.area_id), r = regions.find((x) => x.id === p.region_id), place = [a?.name, r?.name].filter(Boolean).join(", ");
  const url = `${c.site.origin}${c.base}/properties/${p.slug}/`, price = p.price ? money(p.price, p.currency, l) : t.onRequest, open = p.status === "available" || p.status === "reserved", contact = c.site.settings.contact, text = propertyWhatsApp(p.title, p.reference, url, _);
  const plans = media.filter((m) => m.kind === "floor_plan" && m.path && m.width).map((m) => ({ path: m.path!, alt: m.title || _("Floor plan"), width: m.width!, height: m.height! })), other = media.filter((m) => m.kind !== "floor_plan" || !m.width), lat = Number(p.approx_lat ?? a?.lat), lng = Number(p.approx_lng ?? a?.lng);
  const shape = r?.istat_code ? regionShapes(site)[r.istat_code] : undefined, dot = lat && lng ? project(site, lng, lat) : shape && centreOf(shape.box), wide = shape ? shape.box[2] : 1;
  const energy = p.energy_exempt ? _("Exempt") : p.energy_rating && `${p.energy_rating}${p.energy_index ? `, ${_("{n} kWh/m² a year", { n: Number(p.energy_index) })}` : ""}`;
  return (
    <div className={open ? "max-lg:pb-16" : ""}>
      <PropertyView reference={p.reference} />
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 pb-2 pt-2 md:pt-4"><BackLink lang={c.lang} label={t.back} /><Share title={p.title} url={url} label={t.share} copied={t.copied} /></div>
      <div className="mx-auto max-w-[90rem] md:px-10 min-[75rem]:px-16"><Gallery photos={photos} plans={plans} title={p.title} allLabel={t.photos(photos.length)} /></div>
      <div className="wrap grid gap-x-16 pt-7 md:pt-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div>
          <Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: _("Homes"), href: `${c.base}/properties/` }, ...(a && publicAreas.some((x) => x.id === a.id) ? [{ name: a.name, href: `${c.base}/${r?.slug}/${a.slug}/` }] : []), { name: p.title, href: `${c.base}/properties/${p.slug}/` }]} />
          <h1 className="t-page mt-6 text-[clamp(2.125rem,3.8vw,3.5rem)]!">{p.title}</h1>
          <div className="mt-4 flex flex-wrap items-baseline gap-x-6 gap-y-1"><p className="it-head text-[2rem] leading-tight">{price}</p><p className="text-muted">{place}</p>{p.status !== "available" && <p className="bg-primary px-3 py-1 text-[15px] font-semibold text-white">{p.status === "reserved" ? t.reserved : p.status === "sold" ? t.sold : _(p.status)}</p>}</div>
          {p.status === "sold" && <p className="mt-5 bg-pale p-5 font-semibold">{t.soldNote} <a href="#similar" className="link">{_("See similar homes")}</a></p>}{p.status === "reserved" && <p className="mt-5 bg-pale p-5">{t.reservedNote}</p>}
          <section className="py-9 md:py-11"><h2 className="sr-only">{t.about}</h2><Prose html={p.description} /></section>
          <Rows _={_} title="The house" rows={[["Kind of home", p.type && _(words.types[p.type])], ["Condition", p.condition && _(words.conditions[p.condition])], ["Inside", p.living_area && m2(p.living_area, l)], ["Bedrooms", p.bedrooms], ["Bathrooms", p.bathrooms], ["Terrace", p.terrace_area && m2(p.terrace_area, l)], ["Floor", p.floor], ["Year built", p.year_built], ["Parking spaces", p.parking_spaces || null], ["Reference", p.reference]]} />
          <Rows _={_} title="Land" rows={[["Total land", p.land_area && hectares(p.land_area, l)], ["Olive grove", p.olive_grove_area && hectares(p.olive_grove_area, l)], ["Olive trees", p.olive_trees], ["Vineyard", p.vineyard_area && hectares(p.vineyard_area, l)], ["Woodland", p.woodland_area && hectares(p.woodland_area, l)]]} />
          {p.outbuildings?.length > 0 && <section className="border-t border-line py-10 md:py-12"><h2 className="t-sub">{_("Outbuildings")}</h2><ul className="mt-4 border-b border-line">{p.outbuildings.map((o, i) => <li key={i} className="flex justify-between gap-6 border-t border-line py-3 first:border-0"><span className="font-semibold">{o.name}</span><span className="text-right text-muted">{[o.size && m2(Number(o.size), l), o.state && _(STATE[o.state] ?? o.state)].filter(Boolean).join(", ")}</span></li>)}</ul><p className="mt-3 text-[15px] text-muted">{_("Ask how each building is registered before planning a new use for it.")}</p></section>}
          <Rows _={_} title="Practical details" note={p.listed_note} rows={[["Water", names(_, WATER, p.water_source)], ["Heating", names(_, HEATING, p.heating)], ["Access", p.access_road && `${_(ROADS[p.access_road as keyof typeof ROADS])}${p.unpaved_metres ? `, ${_("{n} m unpaved", { n: p.unpaved_metres })}` : ""}`], ["Historic protection", p.listed_status && _(LISTED[p.listed_status as keyof typeof LISTED])], ["Energy class", energy]]} />
          {p.feature_slugs.length > 0 && <section className="border-t border-line py-10 md:py-12"><h2 className="t-sub">{t.features}</h2><ul className="mt-4 gap-x-12 sm:columns-2">{features.filter((f) => p.feature_slugs.includes(f.slug)).map((f) => <li key={f.slug} className="break-inside-avoid border-b border-line py-2.5">{_(f.name)}</li>)}</ul></section>}
          <Rows _={_} title={words.costs.title} note="Figures from the agency. Ask for the latest bills before you decide." rows={[[words.costs.fees, p.community_fees && `${money(p.community_fees, p.currency, l)} ${_(words.costs.per)}`], [words.costs.tax, p.property_tax && `${money(p.property_tax, p.currency, l)} ${_("per year")}`], ["Other", p.other_costs]]} />
          {other.length > 0 && <section className="border-t border-line py-10 md:py-12"><h2 className="t-sub">{t.media}</h2><div className="mt-5 space-y-4">{other.map((m) => m.kind === "video" ? <Video key={m.id} url={m.url!} title={m.title} /> : <a key={m.id} href={m.url ?? mediaUrl(m.path!)} target="_blank" rel="noopener noreferrer" className="flex min-h-14 items-center gap-3 border border-line px-4 font-semibold hover:border-primary">{m.kind === "tour" ? <Rotate3d size={20} strokeWidth={1.6} aria-hidden /> : <FileText size={20} strokeWidth={1.6} aria-hidden />}{m.title || (m.kind === "tour" ? _("Take the virtual tour") : _("Open the document"))}</a>)}</div></section>}
          {(lat || p.nearby.length > 0) && <section className="border-t border-line py-10 md:py-12"><h2 className="t-sub mb-5">{t.location}</h2>{lat && lng ? <><LocationMap site={site} lat={lat} lng={lng}>{shape && dot && <svg viewBox={shape.box.join(" ")} className="mx-auto h-full max-h-72 overflow-visible" role="img" aria-label={_("Map with the area of this home marked: {place}", { place: r!.name })}><path d={shape.d} className="fill-(--m-land)" /><circle cx={dot[0]} cy={dot[1]} r={wide * 0.035} className="fill-action" stroke="#fff" strokeWidth={wide * 0.01} /></svg>}</LocationMap><p className="mt-3 text-[15px] text-muted">{t.approx}</p></> : null}
            {p.nearby.length > 0 && <><h3 className="mt-8 text-lg font-semibold">{t.nearby}</h3><ul className="mt-2 divide-y divide-line">{p.nearby.map((n) => <li key={n.name} className="flex justify-between gap-6 py-3"><span><span className="font-semibold">{n.name}</span> <span className="text-muted">{n.kind}</span></span><span className="text-muted">{n.distance?.replace(/\bkm\b/, _("km"))}</span></li>)}</ul></>}</section>}
        </div>
        {open && (
          <StickyCard id="enquire" className="mb-16 h-fit scroll-mt-20 bg-pale p-5 md:p-7 lg:sticky lg:mb-20">
            {contact.person_name && <div className="mb-5 flex items-center gap-4">{contact.person_photo && <div className="relative size-16 shrink-0 overflow-hidden"><Photo img={contact.person_photo} alt="" sizes="64px" /></div>}<div><p className="font-semibold">{contact.person_name}</p><p className="text-[15px] text-muted">{_(contact.person_role ?? "")}</p></div></div>}
            <h2 className="t-sub">{t.enquire}</h2><p className="mb-4 text-[15px] text-muted">{t.reference} {p.reference}</p>
            {contact.whatsapp && <Button asChild variant="outline" className="mb-5 w-full max-lg:hidden"><TrackedLink event="WhatsApp" detail={{ reference: p.reference }} href={waLink(contact.whatsapp, text)} target="_blank" rel="noopener noreferrer"><MessageCircle size={19} strokeWidth={1.75} aria-hidden />{_("Ask on WhatsApp")}</TrackedLink></Button>}
            <EnquiryForm site={site} type="property" compact lang={c.lang} cta={t.enquire} propertyId={p.id} privacyHref={c.privacyHref} defaults={{ message: _("I'd like to know more about {title} ({reference}).", { title: p.title, reference: p.reference }) }} />
          </StickyCard>)}
      </div>
      {similar.length > 0 && <section id="similar" className="section scroll-mt-20 border-t border-line"><div className="wrap"><h2 className="t-section">{t.similar}</h2><div className="mt-8 grid gap-x-10 gap-y-12 sm:grid-cols-2 md:mt-12 lg:grid-cols-3">{similar.map((x) => <PropertyCard key={x.id} p={x} lang={c.lang} place={areas.find((y) => y.id === x.area_id)?.name ?? ""} sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw" />)}</div><div className="mt-12"><Button asChild variant="outline"><Link href={`${c.base}/properties/`}>{_("All homes")}</Link></Button></div></div></section>}
      {open && <StickyActions number={contact.whatsapp} text={text} reference={p.reference} label={c.t.enquire} />}
      <JsonLd data={{ "@context": "https://schema.org", "@type": "RealEstateListing", name: p.title, url, datePosted: p.published_at, description: clip(plainText(p.description), 500), image: photos.slice(0, 6).map((x) => mediaUrl(x.path)),
        mainEntity: { "@type": p.type === "apartment" ? "Apartment" : p.type === "land" ? "Place" : "House", name: p.title, address: { "@type": "PostalAddress", addressLocality: a?.name, addressRegion: r?.name, addressCountry: words.schemaCountry }, ...(p.type !== "land" && { numberOfBedrooms: p.bedrooms ?? undefined, numberOfBathroomsTotal: p.bathrooms ?? undefined, floorSize: p.living_area ? { "@type": "QuantitativeValue", value: Number(p.living_area), unitCode: "MTK" } : undefined }) },
        offers: { "@type": "Offer", availability: { sold: "https://schema.org/SoldOut", reserved: "https://schema.org/LimitedAvailability" }[p.status as string] ?? "https://schema.org/InStock", ...(p.price && { price: Number(p.price), priceCurrency: p.currency }), url } }} />
    </div>
  );
}

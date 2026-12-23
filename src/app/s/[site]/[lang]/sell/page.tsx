import { notFound } from "next/navigation";
import { anySite, brand } from "@/brands";
import { Breadcrumbs } from "@/components/shared/bits";
import { EnquiryForm } from "@/components/shared/enquiry-form";
import { meta, type Params } from "@/lib/context";
import { getPage } from "@/lib/data";

export async function generateMetadata({ params }: Params) {
  if ((await params).site === "italy") return (await import("@/brands/italy/pages/sell")).generateMetadata({ params });
  const c = await anySite(params), p = await getPage(c.site.id, "sell");
  return meta(c, "/sell/", { title: brand(c.site.id).sell, description: p?.content.main?.intro, seo: p?.seo, index: !!p });
}
export default async function Sell({ params }: Params) {
  if ((await params).site === "italy") return (await import("@/brands/italy/pages/sell")).default({ params });
  const c = await anySite(params), p = await getPage(c.site.id, "sell");
  if (!p) notFound();
  const B = brand(c.site.id), { main, points } = p.content;
  return (
    <>
      <B.PageHero title={main?.headline ?? p.title} intro={main?.intro} image={main?.image}><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: B.sellNow, href: `${c.base}/sell/` }]} /></B.PageHero>
      <section className="bg-sand"><div className="section wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5"><h2 className="t-section">{points?.heading}</h2><ol className="mt-8 space-y-7">{((points?.steps ?? []) as { title: string; text: string }[]).map((s, i) => <li key={i} className="flex gap-5"><span className="w-7 shrink-0 text-2xl font-light text-primary" aria-hidden>{i + 1}</span><div><h3 className="text-lg font-bold">{s.title}</h3><p className="mt-1 text-muted">{s.text}</p></div></li>)}</ol></div>
        <div className="rounded-brand bg-white p-5 md:p-8 lg:col-span-6 lg:col-start-7"><EnquiryForm site={c.site.id} type="seller" lang={c.lang} cta={B.submit} privacyHref={c.privacyHref} /></div>
      </div></section>
    </>
  );
}

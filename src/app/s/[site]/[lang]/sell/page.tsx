import { notFound } from "next/navigation";
import { spain } from "@/brands/spain/guard";
import { PageHero } from "@/brands/spain/sections";
import { Breadcrumbs } from "@/components/shared/bits";
import { EnquiryForm } from "@/components/shared/enquiry-form";
import { meta, type Params } from "@/lib/context";
import { getPage } from "@/lib/data";

export async function generateMetadata({ params }: Params) {
  const c = await spain(params), p = await getPage(c.site.id, "sell");
  return meta(c, "/sell/", { title: "Sell your property in Spain", description: p?.content.main?.intro, seo: p?.seo, index: !!p });
}
export default async function Sell({ params }: Params) {
  const c = await spain(params), p = await getPage(c.site.id, "sell");
  if (!p) notFound();
  const { main, points } = p.content;
  return (
    <>
      <PageHero title={main?.headline ?? p.title} intro={main?.intro} image={main?.image}><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: "Sell my property", href: `${c.base}/sell/` }]} /></PageHero>
      <section className="bg-sand"><div className="section wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5"><h2 className="t-section">{points?.heading}</h2><ol className="mt-8 space-y-7">{((points?.steps ?? []) as { title: string; text: string }[]).map((s, i) => <li key={i} className="flex gap-5"><span className="w-7 shrink-0 text-2xl font-light text-primary" aria-hidden>{i + 1}</span><div><h3 className="text-lg font-bold">{s.title}</h3><p className="mt-1 text-muted">{s.text}</p></div></li>)}</ol></div>
        <div className="rounded-brand bg-white p-5 md:p-8 lg:col-span-6 lg:col-start-7"><EnquiryForm type="seller" lang={c.lang} cta="Submit my property" privacyHref={c.privacyHref} /></div>
      </div></section>
    </>
  );
}

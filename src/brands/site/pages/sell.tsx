import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shared/bits";
import { SellForm } from "@/components/shared/sell-form";
import { context, meta, type Params } from "@/lib/context";
import { getFeatures, getPage } from "@/lib/data";
import { PageHero } from "../sections";

const load = async (params: Params["params"]) => { const { site, lang } = await params, c = await context(site, lang); return { c, p: await getPage(site, "sell") }; };
export async function generateMetadata({ params }: Params) {
  const { c, p } = await load(params);
  return meta(c, "/sell/", { title: c._(`Sell your home in ${c.site.country}`), description: p?.content.main?.intro, seo: p?.seo, index: !!p });
}
/** Owners send their home themselves. It waits in the admin panel until it is accepted. */
export default async function Sell({ params }: Params) {
  const { c, p } = await load(params);
  if (!p) notFound();
  const { main, points } = p.content, features = await getFeatures(c.site.id);
  return (
    <>
      <PageHero title={main?.headline ?? p.title} intro={main?.intro} image={main?.image}><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: c._("Sell my property"), href: `${c.base}/sell/` }]} /></PageHero>
      <section className="bg-pale"><div className="section wrap grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4"><div className="lg:sticky lg:top-28"><h2 className="t-section">{points?.heading}</h2><ol className="mt-7 space-y-6">{((points?.steps ?? []) as { title: string; text: string }[]).map((s, i) => <li key={i} className="border-t-2 border-primary pt-4"><h3 className="t-sub">{s.title}</h3><p className="mt-1.5 text-muted">{s.text}</p></li>)}</ol></div></div>
        <div className="bg-white p-5 md:p-9 lg:col-span-8"><SellForm lang={c.lang} site={c.site.id} features={features.map(({ slug, name }) => ({ slug, name }))} privacyHref={c.privacyHref} /></div>
      </div></section>
    </>
  );
}

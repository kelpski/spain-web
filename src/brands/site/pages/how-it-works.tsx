import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/shared/bits";
import { Button } from "@/components/ui/button";
import { context, meta, type Params } from "@/lib/context";
import { getFaqs, getPage } from "@/lib/data";
import { Faqs, PageHero } from "../sections";

const ctx = async (params: Params["params"]) => { const { site, lang } = await params; return context(site, lang); };
type Item = { title: string; text: string };
export async function generateMetadata({ params }: Params) {
  const c = await ctx(params), p = await getPage(c.site.id, "how-it-works");
  return meta(c, "/how-it-works/", { title: c._("How buying a home through us works"), description: p?.content.main?.intro, seo: p?.seo, index: !!p });
}
export default async function How({ params }: Params) {
  const c = await ctx(params), [p, faqs] = await Promise.all([getPage(c.site.id, "how-it-works"), getFaqs(c.site.id, "how-it-works")]);
  if (!p) notFound();
  const { _ } = c, { main, journey, roles } = p.content;
  return (
    <>
      <PageHero title={main?.headline ?? p.title} intro={main?.intro} image={main?.image}><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: _("How it works"), href: `${c.base}/how-it-works/` }]} /></PageHero>
      <section className="section wrap" aria-label={_("Steps")}><ol className="relative max-w-4xl before:absolute before:bottom-8 before:left-[7px] before:top-3 before:w-px before:bg-primary">{((journey?.steps ?? []) as Item[]).map((s, i) => <li key={i} className="relative pb-12 pl-10 last:pb-0 md:pl-20"><span aria-hidden className="absolute left-0 top-2.5 size-[15px] rounded-full border-[2.5px] border-primary bg-white" /><h2 className="t-sub">{s.title}</h2><p className="t-body mt-2 max-w-2xl whitespace-pre-line text-muted">{s.text}</p></li>)}</ol></section>
      {roles?.columns?.length > 0 && <section className="section bg-pale"><div className="wrap"><h2 className="t-section">{roles.heading}</h2><div className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-3">{(roles.columns as Item[]).map((r, i) => <div key={i} className="border-t-2 border-primary pt-5"><h3 className="t-sub">{r.title}</h3><ul className="mt-4 space-y-3 text-muted">{r.text.split("\n").filter(Boolean).map((x) => <li key={x}>{x}</li>)}</ul></div>)}</div></div></section>}
      <Faqs items={faqs} lang={c.lang} />
      <div className="on-dark bg-primary text-white"><div className="section wrap"><h2 className="t-section max-w-[18ch]">{_("Ready to look at homes?")}</h2><div className="mt-7 flex flex-wrap gap-3"><Button asChild><Link href={`${c.base}/properties/`}>{_("See homes for sale")}</Link></Button><Button asChild variant="light"><Link href={`${c.base}/contact-us/`}>{c.t.search.tell}</Link></Button></div></div></div>
    </>
  );
}

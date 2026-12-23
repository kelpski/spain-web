import Link from "next/link";
import { spain } from "@/brands/spain/guard";
import { Faqs, PageHero } from "@/brands/spain/sections";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/shared/bits";
import { meta, type Params } from "@/lib/context";
import { getFaqs, getPage } from "@/lib/data";
import { notFound } from "next/navigation";

export async function generateMetadata({ params }: Params) {
  if ((await params).site === "italy") return (await import("@/brands/italy/pages/how-it-works")).generateMetadata({ params });
  const c = await spain(params), p = await getPage(c.site.id, "how-it-works");
  return meta(c, "/how-it-works/", { title: "How buying through us works", description: p?.content.main?.intro, seo: p?.seo, index: !!p });
}
export default async function How({ params }: Params) {
  if ((await params).site === "italy") return (await import("@/brands/italy/pages/how-it-works")).default({ params });
  const c = await spain(params), [p, faqs] = await Promise.all([getPage(c.site.id, "how-it-works"), getFaqs(c.site.id, "how-it-works")]);
  if (!p) notFound();
  const { main, journey, roles } = p.content;
  return (
    <>
      <PageHero title={main?.headline ?? p.title} intro={main?.intro} image={main?.image}><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: "How it works", href: `${c.base}/how-it-works/` }]} /></PageHero>
      <section className="wrap"><ol className="border-t border-line">
        {((journey?.steps ?? []) as { title: string; text: string }[]).map((s, i) => (
          <li key={i} className="grid gap-x-8 gap-y-2 border-b border-line py-8 md:grid-cols-12 md:py-10"><span className="text-4xl font-light tracking-[-0.04em] text-primary md:col-span-2 md:text-5xl" aria-hidden>{String(i + 1).padStart(2, "0")}</span><h2 className="t-sub md:col-span-4">{s.title}</h2><p className="t-body whitespace-pre-line text-muted md:col-span-6">{s.text}</p></li>
        ))}
      </ol></section>
      {roles?.columns?.length > 0 && (
        <section className="section"><div className="wrap"><h2 className="t-section">{roles.heading}</h2>
          <div className="mt-8 grid gap-4 md:mt-12 md:grid-cols-3 md:gap-6">{(roles.columns as { title: string; text: string }[]).map((r, i) => (
            <div key={i} className={`rounded-brand p-6 md:p-8 ${["bg-pale", "bg-sand", "border border-line"][i % 3]}`}><h3 className="text-xl font-bold">{r.title}</h3><ul className="mt-4 space-y-3">{r.text.split("\n").filter(Boolean).map((x) => <li key={x}>{x}</li>)}</ul></div>))}</div>
        </div></section>
      )}
      <div className="bg-pale"><Faqs items={faqs} /></div>
      <div className="section wrap"><h2 className="t-section max-w-[20ch]">Ready to start looking?</h2><div className="mt-7 flex flex-wrap gap-3"><Button asChild><Link href={`${c.base}/properties/`}>See homes for sale</Link></Button><Button asChild variant="outline"><Link href={`${c.base}/#enquire`}>{c.t.search.tell}</Link></Button></div></div>
    </>
  );
}

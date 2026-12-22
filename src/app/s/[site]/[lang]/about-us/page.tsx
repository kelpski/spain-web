import { notFound } from "next/navigation";
import { spain } from "@/brands/spain/guard";
import { ContactPerson, PageHero } from "@/brands/spain/sections";
import { Breadcrumbs } from "@/components/shared/bits";
import { Photo } from "@/components/shared/photo";
import { meta, type Params } from "@/lib/context";
import { getPage } from "@/lib/data";
import type { Img } from "@/lib/types";

export async function generateMetadata({ params }: Params) {
  const c = await spain(params), p = await getPage(c.site.id, "about");
  return meta(c, "/about-us/", { title: "About us", description: p?.content.main?.intro, seo: p?.seo, index: !!p });
}
export default async function About({ params }: Params) {
  const c = await spain(params), p = await getPage(c.site.id, "about");
  if (!p) notFound();
  const { main, body, team } = p.content;
  const people = ((team?.people ?? []) as { name: string; role: string; bio: string; photo: Img | null }[]).filter((x) => x.name);
  return (
    <>
      <PageHero title={main?.headline ?? p.title} intro={main?.intro} image={main?.image}><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: "About us", href: `${c.base}/about-us/` }]} /></PageHero>
      <section className="wrap border-t border-line">{((body?.sections ?? []) as { title: string; text: string }[]).map((s, i) => <div key={i} className="grid gap-3 border-b border-line py-8 md:grid-cols-12 md:py-12"><h2 className="t-sub md:col-span-5">{s.title}</h2><p className="t-body whitespace-pre-line text-muted md:col-span-7">{s.text}</p></div>)}</section>
      {people.length > 0 && <section className="section wrap pb-0"><h2 className="t-section">The people you&apos;ll talk to</h2><ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{people.map((x) => <li key={x.name}>{x.photo && <div className="relative mb-4 aspect-[4/5] overflow-hidden rounded-brand"><Photo img={x.photo} alt={x.name} sizes="(min-width: 1024px) 30vw, 100vw" /></div>}<h3 className="text-xl font-bold">{x.name}</h3><p className="text-muted">{x.role}</p><p className="mt-2">{x.bio}</p></li>)}</ul></section>}
      <ContactPerson settings={c.site.settings} heading="Talk to us" lang={c.lang} />
    </>
  );
}

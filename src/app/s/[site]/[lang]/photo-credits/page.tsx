import list from "../../../../../../content/photos.json";
import { spain } from "@/brands/spain/guard";
import { Breadcrumbs } from "@/components/shared/bits";
import { meta, type Params } from "@/lib/context";

/** The licence of the launch photographs asks for the author, the source and the licence. Delete an entry only when its photograph is no longer used. */
export async function generateMetadata({ params }: Params) { return meta(await spain(params), "/photo-credits/", { title: "Photo credits", description: "The photographers whose pictures appear on this website.", index: false }); }
export default async function PhotoCredits({ params }: Params) {
  const c = await spain(params);
  return <div className="wrap pb-24 pt-6 md:pt-8"><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: "Photo credits", href: `${c.base}/photo-credits/` }]} /><h1 className="t-page mt-8">Photo credits</h1>
    <p className="mt-5 max-w-2xl text-lg text-muted">Our thanks to the photographers who share these pictures. They have been cropped and resized. Photographs of homes for sale come from the selling agencies.</p>
    <ul className="mt-10 grid gap-x-10 md:grid-cols-2">{Object.values(list).map((p) => <li key={p.source} className="border-t border-line py-4"><p className="font-semibold">{p.alt}</p><p className="text-muted">Photo by {p.author}. <a className="link" href={p.source} target="_blank" rel="noopener noreferrer">Original</a>, <a className="link" href={p.license} target="_blank" rel="license noopener noreferrer">CC BY 2.0</a></p></li>)}</ul></div>;
}

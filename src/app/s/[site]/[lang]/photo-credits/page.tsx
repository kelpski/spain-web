import list from "../../../../../../content/photos.json";
import { anySite } from "@/brands";
import { Breadcrumbs } from "@/components/shared/bits";
import { meta, type Params } from "@/lib/context";
import { getPhotoCredits } from "@/lib/data";

/** Spain: the launch photographs, listed in content/photos.json. Italy: read from the media library, where each photograph keeps its author, source and licence. */
export async function generateMetadata({ params }: Params) { const c = await anySite(params); return meta(c, "/photo-credits/", { title: c._(c.site.id === "italy" ? "Photo and map credits" : "Photo credits"), description: c._("The photographers whose pictures appear on this website."), index: false }); }
export default async function PhotoCredits({ params }: Params) {
  const c = await anySite(params), italy = c.site.id === "italy", { _ } = c, title = _(italy ? "Photo and map credits" : "Photo credits");
  const photos = italy ? (await getPhotoCredits("italy")).map((p) => ({ alt: _(p.depicts || p.alt || ""), author: p.author, source: p.source_url, license: p.licence_url, name: p.licence })) : Object.values(list).map((p) => ({ ...p, name: "CC BY 2.0" }));
  return <div className="wrap pb-24 pt-6 md:pt-8"><Breadcrumbs origin={c.site.origin} items={[{ name: c.t.home, href: `${c.base}/` }, { name: title, href: `${c.base}/photo-credits/` }]} /><h1 className="t-page mt-8">{title}</h1>
    <p className="mt-5 max-w-2xl text-lg text-muted">{_("Our thanks to the photographers who share these pictures. They have been cropped and resized. Photographs of homes for sale come from the selling agencies.")}</p>
    {italy && <p className="mt-4 max-w-2xl text-lg text-muted">{_("Our maps use administrative boundaries from ISTAT data, simplified and grouped into areas. Published by")} <a className="link" href="https://github.com/openpolis/geojson-italy" target="_blank" rel="noopener noreferrer">openpolis</a>, <a className="link" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="license noopener noreferrer">CC BY 4.0</a>.</p>}
    <ul className="mt-10 grid gap-x-10 md:grid-cols-2">{photos.map((p) => <li key={p.source ?? p.alt} className="border-t border-line py-4"><p className="font-semibold">{p.alt}</p><p className="text-muted">{_("Photo by {name}.", { name: p.author ?? "" })} {p.source && <><a className="link" href={p.source} target="_blank" rel="noopener noreferrer">{_("Original")}</a>, </>}{p.license ? <a className="link" href={p.license} target="_blank" rel="license noopener noreferrer">{p.name}</a> : p.name}</p></li>)}</ul></div>;
}

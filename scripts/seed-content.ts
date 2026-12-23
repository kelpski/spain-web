/** Loads the launch content. Safe to repeat: it only fills rows that staff have not written yet. */
import { areas, contact, faqs, guides, legal, legalTexts, lifestyles, pages, regions } from "../content/spain";
import { db, ok, photos } from "./lib";
const photo = photos("content/photos", "content/photos.json"), site = "spain";
type Row = { id: string; slug: string; content: object; hero: unknown; image: unknown };
async function main() {
  const rs = ok(await db.from("regions").select("*").eq("site_id", site)) as unknown as Row[];
  for (const [slug, r] of Object.entries(regions)) { const row = rs.find((x) => x.slug === slug)!; if (!Object.keys(row.content).length) ok(await db.from("regions").update({ content: r.content, hero: await photo(r.photo), status: "published" }).eq("id", row.id).select("id")); }
  for (const row of ok(await db.from("areas").select("*").eq("site_id", site)) as unknown as Row[]) {
    const a = areas[row.slug]; if (!a || Object.keys(row.content).length) continue;
    const gallery = []; for (const g of a.gallery) gallery.push({ image: await photo(g) });
    ok(await db.from("areas").update({ summary: a.summary, hero: await photo(a.photo), content: { ...a.content, gallery }, status: "published" }).eq("id", row.id).select("id"));
  }
  for (const row of ok(await db.from("lifestyles").select("*").eq("site_id", site)) as unknown as Row[]) if (!row.image && lifestyles[row.slug]) ok(await db.from("lifestyles").update({ image: await photo(lifestyles[row.slug]) }).eq("id", row.id).select("id"));
  const have = (ok(await db.from("pages").select("slug").eq("site_id", site)) as { slug: string }[]).map((x) => x.slug);
  for (const [slug, p] of Object.entries(pages)) {
    if (have.includes(slug)) continue;
    const content = structuredClone(p.content) as Record<string, Record<string, unknown>>;
    if (slug === "home") { content.hero = { image: await photo("hero") }; content.enquiry = { image: await photo("barcelona-seafront") }; }
    if (p.photo) content[p.photo[0]].image = await photo(p.photo[1]);
    ok(await db.from("pages").insert({ site_id: site, slug, title: p.title, content, status: "published" }).select("id"));
  }
  // Legal pages are drafts until a lawyer has approved them.
  for (const [slug, title] of Object.entries(legal)) if (!have.includes(slug)) ok(await db.from("pages").insert({ site_id: site, slug, title, kind: "legal", content: { main: { body: legalTexts[slug] ?? "" } }, status: "draft" }).select("id"));
  if (!(ok(await db.from("faqs").select("id").eq("site_id", site)) as unknown[]).length) ok(await db.from("faqs").insert(faqs.map(([placement, question, answer], sort) => ({ site_id: site, placement, question, answer, sort, status: "published" }))).select("id"));
  const cats = ok(await db.from("guide_categories").select("id,slug").eq("site_id", site)) as { id: string; slug: string }[], written = (ok(await db.from("guides").select("slug").eq("site_id", site)) as { slug: string }[]).map((g) => g.slug);
  const places = ok(await db.from("areas").select("id,slug").eq("site_id", site)) as { id: string; slug: string }[];
  for (const g of guides) if (!written.includes(g.slug)) ok(await db.from("guides").insert({ site_id: site, slug: g.slug, title: g.title, excerpt: g.excerpt, body: g.body, category_id: cats.find((c) => c.slug === g.category)?.id, cover: await photo(g.photo), is_featured: !!g.featured, requires_review: !!g.review, status: g.review ? "draft" : "published", region_id: rs.find((r) => r.slug === g.region)?.id ?? null, area_ids: (g.areas ?? []).map((x) => places.find((a) => a.slug === x)!.id) }).select("id"));
  const { value } = ok(await db.from("site_settings").select("value").eq("site_id", site).eq("key", "contact").single()) as { value: Record<string, unknown> };
  if (!value.person_name) { const { photo: picture, ...person } = contact; ok(await db.from("site_settings").update({ value: { ...value, ...person, person_photo: await photo(picture) } }).eq("site_id", site).eq("key", "contact").select("key")); }
  console.log("Content loaded. Legal pages and the three legal/tax guides are drafts until reviewed.");
}
main().catch((e) => { console.error(e.message); process.exit(1); });

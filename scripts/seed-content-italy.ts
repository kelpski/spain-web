/** Loads the launch content of the Italian website. Safe to repeat: it only fills rows that staff have not written yet. */
import { areas, faqs, guides, legal, lifestyles, pages, region } from "../content/italy";
import { db, ok, photos } from "./lib";
const photo = photos("content/photos-italy", "content/photos-italy.json", "italy"), site = "italy";
type Row = { id: string; slug: string; content: object; image: unknown };
async function main() {
  const tuscany = ok(await db.from("regions").select("id,slug,content").eq("site_id", site).eq("slug", "tuscany").single()) as unknown as Row;
  if (!Object.keys(tuscany.content).length) ok(await db.from("regions").update({ content: region.content, hero: await photo(region.photo), status: "published" }).eq("id", tuscany.id).select("id"));
  const rows = ok(await db.from("areas").select("id,slug,content").eq("site_id", site).eq("region_id", tuscany.id)) as unknown as Row[];
  for (const row of rows) {
    const a = areas[row.slug]; if (!a || Object.keys(row.content).length) continue;
    const gallery = []; for (const g of a.gallery ?? []) gallery.push({ image: await photo(g) });
    ok(await db.from("areas").update({ hero: await photo(a.photo), content: { ...a.content, gallery }, status: "published" }).eq("id", row.id).select("id"));
  }
  for (const row of ok(await db.from("lifestyles").select("id,slug,image").eq("site_id", site)) as unknown as Row[]) if (!row.image && lifestyles[row.slug]) ok(await db.from("lifestyles").update({ image: await photo(lifestyles[row.slug]) }).eq("id", row.id).select("id"));
  const have = (ok(await db.from("pages").select("slug").eq("site_id", site)) as { slug: string }[]).map((x) => x.slug);
  for (const [slug, p] of Object.entries(pages)) {
    if (have.includes(slug)) continue;
    const content = structuredClone(p.content) as Record<string, Record<string, unknown>>;
    if (slug === "home") { content.hero = { image: await photo("tuscan-road") }; content.enquiry = { image: await photo("farmhouse-ponte-darbia") }; }
    if (p.photo) content[p.photo[0]].image = await photo(p.photo[1]);
    ok(await db.from("pages").insert({ site_id: site, slug, title: p.title, content, status: "published" }).select("id"));
  }
  for (const [slug, title] of Object.entries(legal)) if (!have.includes(slug)) ok(await db.from("pages").insert({ site_id: site, slug, title, kind: "legal", content: { main: { body: "" } }, status: "draft" }).select("id"));
  if (!(ok(await db.from("faqs").select("id").eq("site_id", site)) as unknown[]).length) ok(await db.from("faqs").insert(faqs.map(([placement, question, answer], sort) => ({ site_id: site, placement, question, answer, sort, status: "published" }))).select("id"));
  const cats = ok(await db.from("guide_categories").select("id,slug").eq("site_id", site)) as { id: string; slug: string }[], written = (ok(await db.from("guides").select("slug").eq("site_id", site)) as { slug: string }[]).map((g) => g.slug);
  for (const g of guides) {
    if (written.includes(g.slug)) continue;
    ok(await db.from("guides").insert({ site_id: site, slug: g.slug, title: g.title, excerpt: g.excerpt, body: g.body, category_id: cats.find((c) => c.slug === g.category)?.id, cover: await photo(g.photo), is_featured: !!g.featured, requires_review: !!g.review, status: g.review ? "draft" : "published", region_id: g.region ? tuscany.id : null, area_ids: (g.areas ?? []).map((s) => rows.find((r) => r.slug === s)!.id) }).select("id"));
  }
  console.log("Italian content loaded. Legal pages and the three legal/tax guides are drafts until reviewed.");
}
main().catch((e) => { console.error(e.message); process.exit(1); });

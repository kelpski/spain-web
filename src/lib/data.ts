import "server-only";
import { draftMode } from "next/headers";
import { cache } from "react";
import { IS_PRODUCTION, siteOrigin } from "./env";
import { ENTITIES, localise } from "./i18n/localise";
import { wordsFor } from "./i18n/server";
import { locale } from "./locale";
import { wantedFeatures, type Filters } from "./search";
import { publicClient } from "./supabase/public";
import { sessionClient } from "./supabase/server";
import type { Area, Faq, Feature, Guide, Lifestyle, Media, Page, Photo, PhotoCredit, Property, Region, Settings, SiteId } from "./types";

export const PAGE_SIZE = 12;
const LIVE = ["available", "reserved"];
export const isPreview = cache(async () => (await draftMode()).isEnabled);
const db = async (site: string) => ((await isPreview()) ? sessionClient() : publicClient(site));

function must<T>({ data, error }: { data: T | null; error: { message: string } | null }): T {
  if (error) throw new Error(error.message);
  return data as T;
}
/** Test records never appear on the live website, whatever their status. */
const TEST = IS_PRODUCTION ? [false] : [false, true];

/** Published translations of these rows in the language of the page. English needs none, and what has no translation stays English. */
async function translated<T extends { id: string }>(site: string, entity: keyof typeof ENTITIES, rows: T[]): Promise<T[]> {
  const lang = locale();
  if (lang === "en" || !rows.length) return rows;
  let q = publicClient(site).from("translations").select("entity_id,fields").eq("site_id", site).eq("entity", entity).eq("locale", lang).eq("status", "published");
  if (rows.length <= 50) q = q.in("entity_id", rows.map((r) => r.id));
  const found = new Map((must(await q) as { entity_id: string; fields: Record<string, string> }[]).map((t) => [t.entity_id, t.fields]));
  // What staff translated comes first, then the translations of the launch content that come with the code.
  return rows.map((r) => { const t = { ...wordsFor(lang), ...found.get(r.id) }, keep = r as Record<string, unknown>; return { ...r, ...Object.fromEntries(ENTITIES[entity].columns.filter((c) => c in keep).map((c) => [c, localise(keep[c], t)])) }; });
}

export const getSite = cache(async (site: string) => {
  const [s, d, k] = await Promise.all([
    publicClient(site).from("sites").select("id,name,country,default_locale,published_locales,is_live").eq("id", site).maybeSingle(),
    publicClient(site).from("site_domains").select("host").eq("site_id", site).eq("is_primary", true).maybeSingle(),
    publicClient(site).from("site_settings").select("key,value").eq("site_id", site),
  ]);
  const row = must(s) as { id: SiteId; name: string; default_locale: string; published_locales: string[]; is_live: boolean } | null;
  if (!row) return null;
  const settings: Settings = { contact: {}, social: {}, company: {}, navigation: {}, sharing: {} };
  for (const { key, value } of must(k) as { key: keyof Settings; value: never }[]) settings[key] = value;
  const host = (must(d) as { host: string } | null)?.host;
  return { ...row, settings, origin: siteOrigin(site, host) };
});
export type Site = NonNullable<Awaited<ReturnType<typeof getSite>>>;

export const getRegions = cache(async (site: string) => translated(site, "regions", must(await (await db(site)).from("regions").select("*").eq("site_id", site).order("sort")) as Region[]));
export const getAreas = cache(async (site: string) => translated(site, "areas", must(await (await db(site)).from("areas").select("*").eq("site_id", site).order("sort")) as Area[]));
export const getLifestyles = cache(async (site: string) => translated(site, "lifestyles", must(await (await db(site)).from("lifestyles").select("*").eq("site_id", site).order("sort")) as Lifestyle[]));
export const getFeatures = cache(async (site: string) => must(await publicClient("shared").from("features").select("*").contains("site_ids", [site]).order("sort")) as Feature[]);
/** Author and licence of every library photograph the website shows. */
export const getPhotoCredits = async (site: string) => {
  const seen = new Set<string>(); // one photograph can be stored more than once
  return (must(await publicClient(site).rpc("photo_credits", { p_site: site })) as PhotoCredit[]).filter((p) => { const k = p.source_url || p.path; return !seen.has(k) && !!seen.add(k); });
};
export const getFaqs = async (site: string, placement: string) =>
  translated(site, "faqs", must(await (await db(site)).from("faqs").select("*").eq("site_id", site).eq("placement", placement).order("sort")) as Faq[]);

export const getPage = cache(async (site: string, slug: string): Promise<Page | null> => {
  const preview = await isPreview();
  const cols = "id,slug,title,kind,status,content,seo,updated_at" + (preview ? ",draft_content" : "");
  const row = must(await (await db(site)).from("pages").select(cols).eq("site_id", site).eq("slug", slug).maybeSingle()) as unknown as (Page & { draft_content?: Page["content"] }) | null;
  if (!row) return null;
  return (await translated(site, "pages", [preview && row.draft_content ? { ...row, content: row.draft_content } : row]))[0];
});
export const getPublishedPageSlugs = cache(async (site: string) =>
  must(await publicClient(site).from("pages").select("slug,updated_at,kind").eq("site_id", site)) as { slug: string; updated_at: string; kind: string }[]);

const GUIDE = "id,site_id,slug,title,excerpt,body,cover,category_id,author,is_featured,region_id,area_ids,status,requires_review,review_status,reviewed_by,reviewed_on,seo,published_at,updated_at";
export const getGuides = cache(async (site: string) =>
  translated(site, "guides", must(await (await db(site)).from("guides").select(GUIDE).eq("site_id", site).eq("status", "published").order("is_featured", { ascending: false }).order("published_at", { ascending: false })) as unknown as Guide[]));
export const getGuide = cache(async (site: string, slug: string) => {
  const g = must(await (await db(site)).from("guides").select(GUIDE).eq("site_id", site).eq("slug", slug).maybeSingle()) as unknown as Guide | null;
  return g && (await translated(site, "guides", [g]))[0];
});
export const getGuideCategories = cache(async (site: string) =>
  translated(site, "guide_categories", must(await publicClient(site).from("guide_categories").select("*").eq("site_id", site).order("sort")) as { id: string; slug: string; name: string }[]));

/** How many homes are on the market in each area; used for counts and to decide which area pages may exist. */
export const getAreaCounts = cache(async (site: string) => {
  const rows = must(await publicClient(site).from("properties").select("area_id,region_id").eq("site_id", site).in("is_test", TEST).in("status", LIVE).limit(1000)) as { area_id: string; region_id: string }[];
  const count: Record<string, number> = {};
  for (const r of rows) for (const id of [r.area_id, r.region_id]) count[id] = (count[id] ?? 0) + 1;
  return count;
});
/** Area pages exist only with a real guide text or at least one home for sale. */
export const getPublicAreas = cache(async (site: string) => {
  const [areas, counts] = await Promise.all([getAreas(site), getAreaCounts(site)]);
  return areas.filter((a) => a.status === "published" && (a.content?.introduction || counts[a.id])).map((a) => ({ ...a, count: counts[a.id] ?? 0 }));
});

export async function getFeatured(site: string, limit = 6, regionId?: string) {
  let q = publicClient(site).from("properties").select("*").eq("site_id", site).in("is_test", TEST).eq("is_featured", true).eq("status", "available");
  if (regionId) q = q.eq("region_id", regionId);
  return translated(site, "properties", must(await q.order("featured_order").order("published_at", { ascending: false }).limit(limit)) as Property[]);
}
const CARD = "id,slug,title,price,currency,status,is_featured,area_id,region_id,bedrooms,bathrooms,living_area,cover,type,lifestyle_slugs";
const FINDER = { spain: CARD, italy: `${CARD},land_area,condition,feature_slugs` };
/** What the homepage finder filters in the browser: only the fields a card needs, featured homes first. */
export async function getFinderHomes(site: string, limit = 300) {
  return translated(site, "properties", must(await publicClient(site).from("properties").select(FINDER[site === "italy" ? "italy" : "spain"] as "*").eq("site_id", site).in("is_test", TEST).in("status", LIVE)
    .order("is_featured", { ascending: false }).order("published_at", { ascending: false }).limit(limit)) as Property[]);
}
/** The features at least one home for sale has: a filter that can never find anything is not offered. */
export const getUsedFeatures = cache(async (site: string) => {
  const [features, homes] = await Promise.all([getFeatures(site), getFinderHomes(site)]), used = new Set(homes.flatMap((h) => h.feature_slugs ?? []));
  return features.filter((f) => used.has(f.slug)).map(({ slug, name }) => ({ slug, name }));
});
export async function getLatest(site: string, where: { area_id?: string; region_id?: string }, limit = 6) {
  let q = publicClient(site).from("properties").select("*").eq("site_id", site).in("is_test", TEST).in("status", LIVE);
  for (const [k, v] of Object.entries(where)) if (v) q = q.eq(k, v);
  return translated(site, "properties", must(await q.order("published_at", { ascending: false }).limit(limit)) as Property[]);
}

export async function searchProperties(site: string, f: Filters, mode: "page" | "count" | "map" | "more") {
  const [regions, areas] = await Promise.all([getRegions(site), getAreas(site)]);
  const cols = (mode === "map" ? "id,slug,title,reference,price,currency,status,type,area_id,region_id,bedrooms,bathrooms,living_area,cover,approx_lat,approx_lng" : mode === "count" ? "id" : "*") as "*";
  let q = publicClient(site, false).from("properties").select(cols, { count: "exact", head: mode === "count" }).eq("site_id", site).in("is_test", TEST).in("status", LIVE);
  // An unknown place gives no results rather than silently ignoring what the visitor asked for.
  const none = "00000000-0000-0000-0000-000000000000";
  if (f.region) q = q.eq("region_id", regions.find((r) => r.slug === f.region)?.id ?? none);
  if (f.area.length) { const ids = areas.filter((a) => f.area.includes(a.slug)).map((a) => a.id); q = q.in("area_id", ids.length ? ids : [none]); }
  if (f.type.length) q = q.in("type", f.type);
  if (f.condition.length) q = q.in("condition", f.condition);
  if (f.minPrice) q = q.gte("price", f.minPrice);
  if (f.maxPrice) q = q.lte("price", f.maxPrice);
  if (f.beds) q = q.gte("bedrooms", f.beds);
  if (f.baths) q = q.gte("bathrooms", f.baths);
  if (f.minLiving) q = q.gte("living_area", f.minLiving);
  if (f.maxLiving) q = q.lte("living_area", f.maxLiving);
  if (f.minLand) q = q.gte("land_area", f.minLand);
  if (f.maxLand) q = q.lte("land_area", f.maxLand);
  const wanted = wantedFeatures(f);
  if (wanted.length) q = q.contains("feature_slugs", wanted);
  if (f.lifestyle) q = q.contains("lifestyle_slugs", [f.lifestyle]);
  if (mode === "count") { const { count, error } = await q; if (error) throw new Error(error.message); return { items: [] as Property[], total: count ?? 0 }; }
  // Homes without a public price always come last when sorting by price.
  if (f.sort === "price-asc") q = q.order("price", { ascending: true, nullsFirst: false });
  else if (f.sort === "price-desc") q = q.order("price", { ascending: false, nullsFirst: false });
  else if (f.sort === "largest") q = q.order("living_area", { ascending: false, nullsFirst: false });
  q = q.order("published_at", { ascending: false }).order("id");
  q = mode === "map" ? q.limit(500) : q.range(mode === "more" ? 0 : (f.page - 1) * PAGE_SIZE, // “Show more” keeps what is already on the page
    f.page * PAGE_SIZE - 1);
  const { data, count, error } = await q;
  if (error && error.code !== "PGRST103") throw new Error(error.message); // page past the end
  return { items: await translated(site, "properties", (data ?? []) as unknown as Property[]), total: count ?? 0 };
}

/** Photograph descriptions are translated together with their home. */
async function photoTexts(p: Property, photos: Photo[]): Promise<Photo[]> {
  const [{ cover }] = await translated(p.site_id, "properties", [{ id: p.id, cover: photos }]);
  return cover;
}
export const getProperty = cache(async (site: string, slug: string) => {
  const client = await db(site);
  const p = must(await client.from("properties").select("*").eq("site_id", site).in("is_test", TEST).eq("slug", slug).maybeSingle()) as Property | null;
  if (!p || p.deleted_at) return null;
  const [photos, media] = await Promise.all([
    client.from("property_photos").select("*").eq("property_id", p.id).order("position"),
    client.from("property_media").select("*").eq("property_id", p.id).eq("is_approved", true).order("position"),
  ]);
  const [property] = await translated(site, "properties", [p]), list = await photoTexts(p, must(photos) as Photo[]);
  return { property, photos: [...list.filter((x) => x.is_cover), ...list.filter((x) => !x.is_cover)], media: must(media) as Media[] };
});

/** Closest matches by place, type, price, bedrooms and shared features. Only homes a visitor could still buy. */
export async function getSimilar(p: Property, limit = 4) {
  const rows = must(await publicClient(p.site_id).from("properties").select("*").eq("site_id", p.site_id).in("is_test", TEST).eq("status", "available").neq("id", p.id).limit(200)) as Property[];
  const score = (o: Property) => {
    let s = 0;
    if (o.area_id === p.area_id) s += 4; else if (o.region_id === p.region_id) s += 1;
    if (o.type === p.type) s += 3;
    if (o.price && p.price) s += Math.max(0, 3 - Math.abs(Math.log(Number(o.price) / Number(p.price))) * 3);
    if (o.bedrooms != null && p.bedrooms != null) s += Math.max(0, 2 - Math.abs(o.bedrooms - p.bedrooms));
    return s + o.feature_slugs.filter((x) => p.feature_slugs.includes(x)).length * 0.3;
  };
  return translated(p.site_id, "properties", rows.map((o) => [score(o), o] as const).sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, o]) => o));
}

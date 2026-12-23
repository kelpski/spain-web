/** Clearly labelled sample data for development and automated tests. Refuses to run against a live website. */
import { randomUUID } from "node:crypto";
import { sampleTranslations } from "./sample-texts";
import { db, isLocal, isProduction, ok, photos } from "./lib";
if (isProduction || (!isLocal && process.env.ALLOW_TEST_DATA !== "yes")) { console.error("Refusing: sample data is only for local or staging projects (set ALLOW_TEST_DATA=yes on staging)."); process.exit(1); }
const photo = photos("tests/support/photos", "tests/support/photos.json");
const L = (t: string, o: Record<string, unknown>, features: string[], life: string, pics: string[]) => ({ t, o, features, life, pics });
const inside = ["kitchen", "bedroom-light", "bedroom-suite", "bedroom-white", "bedroom-balcony", "bedroom-warm"];
const list = [
  L("Villa with garden and pool", { area: "santa-ponsa", type: "villa", price: 1950000, bedrooms: 4, bathrooms: 3, living_area: 290, terrace_area: 90, land_area: 1100, parking_spaces: 2, year_built: 2008, condition: "ready", energy_rating: "C", community_fees: 40, property_tax: 1650, is_featured: true }, ["pool", "terrace", "parking", "private-garden", "air-conditioning"], "by-the-sea", ["garden-pool", "porch", ...inside]),
  L("Modern villa above the harbour", { area: "port-dandratx", type: "villa", price: 4850000, bedrooms: 5, bathrooms: 5, living_area: 520, terrace_area: 210, land_area: 1650, parking_spaces: 3, year_built: 2021, condition: "new", energy_rating: "A", property_tax: 4200, is_featured: true }, ["pool", "sea-view", "terrace", "parking", "garage", "air-conditioning", "outdoor-kitchen"], "by-the-sea", ["evening-villa", "infinity-pool", "open-house", ...inside.slice(0, 4)]),
  L("Stone townhouse near the square", { area: "soller", type: "townhouse", price: 895000, bedrooms: 3, bathrooms: 2, living_area: 185, terrace_area: 40, year_built: 1910, condition: "updating", energy_exempt: true, is_featured: true }, ["terrace", "fireplace"], "in-the-countryside", ["stone-terrace", "living-finca", "bedroom-white", "bedroom-warm", "kitchen"]),
  L("Finca with mountain views", { area: "pollenca", type: "country-house", price: 2400000, bedrooms: 5, bathrooms: 4, living_area: 410, terrace_area: 160, land_area: 14500, olive_grove_area: 4000, olive_trees: 60, year_built: 1890, condition: "ready", energy_rating: "D", heating: ["heat-pump", "wood"], access_road: "gravel", unpaved_metres: 500, water_source: ["well", "tank"], listed_status: "not-listed", outbuildings: [{ name: "Guest house", size: "60", state: "restored" }, { name: "Tool store", size: "18", state: "usable" }], nearby: [{ name: "Sample village", kind: "Shops and bar", distance: "3 km" }], is_featured: true }, ["pool", "terrace", "parking", "fireplace", "private-garden", "guest-house", "countryside-view"], "in-the-countryside", ["finca-terrace", "bay-pool", "living-finca", "bedroom-warm", "stone-terrace", "bedroom-light"]),
  L("Seafront apartment with shared pool", { area: "illetas", type: "apartment", price: 1290000, bedrooms: 2, bathrooms: 2, living_area: 118, terrace_area: 32, floor: "3rd", parking_spaces: 1, year_built: 1998, condition: "ready", energy_rating: "E", community_fees: 450, is_featured: true }, ["pool", "sea-view", "terrace", "lift", "parking"], "by-the-sea", ["palm-pool", "bedroom-balcony", "kitchen", "bedroom-white"]),
  L("Penthouse with roof terrace", { area: "palma", type: "penthouse", price: null, price_on_request: true, bedrooms: 3, bathrooms: 3, living_area: 210, terrace_area: 130, floor: "5th", year_built: 2016, condition: "ready", energy_rating: "B", is_featured: true }, ["terrace", "lift", "air-conditioning", "sea-view"], "in-the-city", ["open-house", "kitchen", "bedroom-suite", "bedroom-light"]),
  L("Old-town apartment with balcony", { area: "palma", type: "apartment", price: 545000, bedrooms: 2, bathrooms: 1, living_area: 92, floor: "2nd", year_built: 1935, condition: "updating", energy_rating: "F", community_fees: 80 }, ["balcony", "lift"], "in-the-city", ["bedroom-balcony", "kitchen", "bedroom-white"]),
  L("Villa beside the golf course", { area: "son-vida", type: "villa", price: 6900000, bedrooms: 6, bathrooms: 7, living_area: 780, terrace_area: 340, land_area: 2900, parking_spaces: 4, year_built: 2019, condition: "new", energy_rating: "A", community_fees: 600 }, ["pool", "sea-view", "terrace", "parking", "garage", "gated", "air-conditioning"], "by-the-sea", ["white-house", "infinity-pool", "open-house", ...inside.slice(0, 3)]),
  L("Family villa near the beach", { area: "santa-ponsa", type: "villa", price: 1475000, bedrooms: 4, bathrooms: 3, living_area: 240, terrace_area: 70, land_area: 800, parking_spaces: 1, year_built: 1994, condition: "updating", energy_rating: "E" }, ["pool", "terrace", "parking"], "by-the-sea", ["bay-pool", "porch", "kitchen", "bedroom-light"]),
  L("Marina apartment", { area: "portals-nous", type: "apartment", price: 980000, bedrooms: 2, bathrooms: 2, living_area: 105, terrace_area: 18, floor: "1st", parking_spaces: 1, year_built: 2003, condition: "ready", energy_rating: "D", reserved: true }, ["lift", "parking", "terrace"], "by-the-sea", ["white-garden", "kitchen", "bedroom-suite"]),
  L("New apartment with garden", { area: "santa-ponsa", type: "new-development", price: 725000, bedrooms: 3, bathrooms: 2, living_area: 128, terrace_area: 45, parking_spaces: 1, year_built: 2026, condition: "new", energy_rating: "A" }, ["pool", "parking", "lift", "shared-garden"], "new-developments", ["white-house", "kitchen", "bedroom-white"]),
  L("Building plot with sea view", { area: "port-dandratx", type: "land", price: 1600000, land_area: 1200, energy_exempt: true }, ["sea-view"], "by-the-sea", ["infinity-pool"]),
  L("Village house with patio", { area: "pollenca", type: "townhouse", price: 620000, bedrooms: 3, bathrooms: 2, living_area: 150, terrace_area: 25, year_built: 1925, condition: "renovation", energy_exempt: true }, ["terrace"], "in-the-countryside", ["white-garden", "living-finca", "bedroom-warm"]),
  L("Sold: apartment on the bay", { area: "illetas", type: "apartment", price: 860000, bedrooms: 2, bathrooms: 2, living_area: 99, terrace_area: 20, year_built: 1989, condition: "ready", energy_rating: "E", sold: true }, ["pool", "terrace"], "by-the-sea", ["palm-pool", "bedroom-balcony"]),
  L("Garden apartment by the bay", { area: "portals-nous", type: "apartment", price: 690000, bedrooms: 2, bathrooms: 1, living_area: 88, terrace_area: 30, year_built: 2001, condition: "ready", energy_rating: "D" }, ["pool", "terrace", "parking"], "by-the-sea", ["porch", "kitchen", "bedroom-light"]),
  // Barcelona
  L("Period apartment with gallery", { area: "eixample", type: "apartment", price: 1180000, bedrooms: 3, bathrooms: 2, living_area: 142, terrace_area: 12, floor: "3rd", year_built: 1908, condition: "ready", energy_rating: "D", community_fees: 200, is_featured: true }, ["balcony", "lift", "air-conditioning"], "in-the-city", ["bedroom-balcony", "kitchen", "bedroom-suite", "bedroom-white"]),
  L("Penthouse with two terraces", { area: "eixample", type: "penthouse", price: 2350000, bedrooms: 3, bathrooms: 3, living_area: 168, terrace_area: 95, floor: "7th", year_built: 1930, condition: "new", energy_rating: "B" }, ["terrace", "lift", "air-conditioning"], "in-the-city", ["open-house", "bedroom-suite", "kitchen"]),
  L("Top-floor apartment near the square", { area: "gracia", type: "apartment", price: 565000, bedrooms: 2, bathrooms: 1, living_area: 78, terrace_area: 20, floor: "4th", year_built: 1925, condition: "ready", energy_rating: "E" }, ["terrace", "balcony"], "in-the-city", ["bedroom-white", "kitchen", "bedroom-light"]),
  L("Family apartment with shared pool", { area: "sarria-sant-gervasi", type: "apartment", price: 1690000, bedrooms: 4, bathrooms: 3, living_area: 205, terrace_area: 28, floor: "2nd", parking_spaces: 2, year_built: 1988, condition: "ready", energy_rating: "D", community_fees: 550, is_featured: true }, ["pool", "terrace", "lift", "parking", "shared-garden"], "in-the-city", ["palm-pool", "bedroom-light", "kitchen", "bedroom-suite"]),
  L("New apartment near the beach", { area: "poblenou", type: "new-development", price: 795000, bedrooms: 2, bathrooms: 2, living_area: 91, terrace_area: 14, floor: "5th", parking_spaces: 1, year_built: 2026, condition: "new", energy_rating: "A" }, ["pool", "terrace", "lift", "parking"], "new-developments", ["bedroom-suite", "kitchen", "bedroom-white"]),
  L("Old-town apartment with beams", { area: "old-town", type: "apartment", price: 430000, bedrooms: 1, bathrooms: 1, living_area: 61, floor: "2nd", year_built: 1880, condition: "updating", energy_rating: "F" }, ["balcony"], "in-the-city", ["bedroom-warm", "kitchen"]),
  // Madrid
  L("Period apartment on a grand avenue", { area: "salamanca", type: "apartment", price: 2790000, bedrooms: 4, bathrooms: 4, living_area: 238, floor: "3rd", year_built: 1915, condition: "ready", energy_rating: "C", community_fees: 700, is_featured: true }, ["balcony", "lift", "air-conditioning"], "in-the-city", ["bedroom-suite", "kitchen", "bedroom-balcony", "bedroom-light"]),
  L("Penthouse with city views", { area: "salamanca", type: "penthouse", price: 3950000, bedrooms: 3, bathrooms: 4, living_area: 215, terrace_area: 110, floor: "8th", parking_spaces: 2, year_built: 1972, condition: "new", energy_rating: "B" }, ["terrace", "lift", "parking", "air-conditioning"], "in-the-city", ["evening-villa", "open-house", "bedroom-suite", "kitchen"]),
  L("Renovated apartment with balconies", { area: "chamberi", type: "apartment", price: 985000, bedrooms: 2, bathrooms: 2, living_area: 108, floor: "2nd", year_built: 1922, condition: "ready", energy_rating: "D", is_featured: true }, ["balcony", "lift", "air-conditioning"], "in-the-city", ["bedroom-light", "kitchen", "bedroom-white"]),
  L("Family apartment by the park", { area: "retiro", type: "apartment", price: 1420000, bedrooms: 4, bathrooms: 2, living_area: 164, terrace_area: 9, floor: "6th", parking_spaces: 1, year_built: 1965, condition: "updating", energy_rating: "E" }, ["terrace", "lift", "parking"], "in-the-city", ["bedroom-balcony", "bedroom-white", "kitchen"]),
  L("Attic with roof terrace", { area: "centro", type: "apartment", price: 640000, bedrooms: 1, bathrooms: 1, living_area: 67, terrace_area: 24, floor: "5th", year_built: 1900, condition: "ready", energy_rating: "E" }, ["terrace", "lift"], "in-the-city", ["white-garden", "bedroom-warm", "kitchen"]),
];
/** The titles in Russian, French and Spanish. */
const TITLES: Record<string, string[]> = {
  "Villa with garden and pool": ["Вилла с садом и бассейном", "Villa avec jardin et piscine", "Villa con jardín y piscina"],
  "Modern villa above the harbour": ["Современная вилла над гаванью", "Villa moderne au-dessus du port", "Villa moderna sobre el puerto"],
  "Stone townhouse near the square": ["Каменный таунхаус рядом с площадью", "Maison de ville en pierre près de la place", "Casa de pueblo de piedra cerca de la plaza"],
  "Finca with mountain views": ["Финка с видом на горы", "Finca avec vue sur les montagnes", "Finca con vistas a la montaña"],
  "Seafront apartment with shared pool": ["Квартира у моря с общим бассейном", "Appartement en front de mer avec piscine commune", "Piso en primera línea con piscina comunitaria"],
  "Penthouse with roof terrace": ["Пентхаус с террасой на крыше", "Penthouse avec toit-terrasse", "Ático con terraza en la azotea"],
  "Old-town apartment with balcony": ["Квартира с балконом в старом городе", "Appartement avec balcon dans la vieille ville", "Piso con balcón en el casco antiguo"],
  "Villa beside the golf course": ["Вилла рядом с полем для гольфа", "Villa au bord du golf", "Villa junto al campo de golf"],
  "Family villa near the beach": ["Семейная вилла рядом с пляжем", "Villa familiale près de la plage", "Villa familiar cerca de la playa"],
  "Marina apartment": ["Квартира у яхтенной гавани", "Appartement sur la marina", "Piso en el puerto deportivo"],
  "New apartment with garden": ["Новая квартира с садом", "Appartement neuf avec jardin", "Piso nuevo con jardín"],
  "Building plot with sea view": ["Участок под строительство с видом на море", "Terrain à bâtir avec vue sur la mer", "Solar con vistas al mar"],
  "Village house with patio": ["Деревенский дом с патио", "Maison de village avec patio", "Casa de pueblo con patio"],
  "Sold: apartment on the bay": ["Продано: квартира у залива", "Vendu : appartement sur la baie", "Vendido: piso en la bahía"],
  "Garden apartment by the bay": ["Квартира с садом у залива", "Appartement avec jardin près de la baie", "Piso con jardín junto a la bahía"],
  "Period apartment with gallery": ["Старинная квартира с галереей", "Appartement ancien avec galerie", "Piso de época con galería"],
  "Penthouse with two terraces": ["Пентхаус с двумя террасами", "Penthouse avec deux terrasses", "Ático con dos terrazas"],
  "Top-floor apartment near the square": ["Квартира на верхнем этаже рядом с площадью", "Appartement au dernier étage près de la place", "Piso en última planta cerca de la plaza"],
  "Family apartment with shared pool": ["Семейная квартира с общим бассейном", "Appartement familial avec piscine commune", "Piso familiar con piscina comunitaria"],
  "New apartment near the beach": ["Новая квартира рядом с пляжем", "Appartement neuf près de la plage", "Piso nuevo cerca de la playa"],
  "Old-town apartment with beams": ["Квартира с балками в старом городе", "Appartement avec poutres dans la vieille ville", "Piso con vigas en el casco antiguo"],
  "Period apartment on a grand avenue": ["Старинная квартира на парадном проспекте", "Appartement ancien sur une grande avenue", "Piso de época en una gran avenida"],
  "Penthouse with city views": ["Пентхаус с видом на город", "Penthouse avec vue sur la ville", "Ático con vistas a la ciudad"],
  "Renovated apartment with balconies": ["Отремонтированная квартира с балконами", "Appartement rénové avec balcons", "Piso reformado con balcones"],
  "Family apartment by the park": ["Семейная квартира у парка", "Appartement familial près du parc", "Piso familiar junto al parque"],
  "Attic with roof terrace": ["Мансарда с террасой на крыше", "Logement sous les toits avec terrasse", "Buhardilla con terraza en la azotea"],
};
async function main() {
  const site = "spain", areas = ok(await db.from("areas").select("id,slug,name,region_id,lat,lng").eq("site_id", site)) as { id: string; slug: string; name: string; region_id: string; lat: number; lng: number }[];
  const life = ok(await db.from("lifestyles").select("id,slug").eq("site_id", site)) as { id: string; slug: string }[];
  const agency = (ok(await db.from("agencies").insert({ site_id: site, name: "TEST Agency (sample)", status: "active", email: "agency@example.test", notes: "Sample record for testing" }).select("id").single()) as { id: string }).id;
  for (const [i, x] of list.entries()) {
    const { area, is_featured, sold, reserved, ...rest } = x.o as Record<string, never>, a = areas.find((q) => q.slug === area)!;
    const title = `TEST ${x.t}`, slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const description = `<p>This is sample text for testing the website. It does not describe a real home.</p><p>A real description says what the rooms are like, which way they face and what the building offers.</p><h3>Layout</h3><ul><li>Living room with access to the outside</li><li>Kitchen with dining area</li><li>Main bedroom with its own bathroom</li></ul>`;
    const p = ok(await db.from("properties").insert({ site_id: site, title, slug, description, region_id: a.region_id, area_id: a.id, is_test: true, approx_lat: Number(a.lat) + ((i % 3) - 1) * (a.lng > 2.3 ? 0.01 : 0.002), approx_lng: Number(a.lng) + ((i % 4) - 1.5) * (a.lng > 2.3 ? 0.01 : 0.002), ...rest }).select("id").single()) as { id: string };
    ok(await db.from("property_private").update({ agency_id: agency, publication_permission: true, permission_note: "Sample data", last_confirmed_at: new Date(Date.now() - i * 9 * 864e5).toISOString().slice(0, 10), internal_notes: "Sample record" }).eq("property_id", p.id).select("property_id"));
    ok(await db.from("property_features").insert(x.features.map((feature_slug) => ({ property_id: p.id, feature_slug }))).select("property_id"));
    ok(await db.from("property_lifestyles").insert({ property_id: p.id, lifestyle_id: life.find((l) => l.slug === x.life)!.id }).select("property_id"));
    const alts: string[] = [];
    for (const [n, name] of [...new Set(x.pics)].entries()) { const img = await photo(name); alts.push(img.alt); ok(await db.from("property_photos").insert({ property_id: p.id, ...img, alt: `Sample photograph: ${img.alt}`, position: n, is_cover: n === 0 }).select("id")); }
    await sampleTranslations(site, p.id, title, TITLES[x.t], alts);
    ok(await db.from("properties").update({ status: "available", published_at: new Date(Date.now() - i * 864e5).toISOString() }).eq("id", p.id).select("id"));
    if (is_featured) ok(await db.from("properties").update({ is_featured: true, featured_order: i }).eq("id", p.id).select("id"));
    if (reserved || sold) ok(await db.from("properties").update({ status: sold ? "sold" : "reserved" }).eq("id", p.id).select("id"));
  }
  ok(await db.from("site_settings").update({ value: { notify_email: "owner@example.test", from_email: "hello@example.test", reply_to: "" } }).eq("site_id", site).eq("key", "notifications").select("key"));
  // The real addresses are not known yet: these open the front page of each platform, and the first test website of the Italian site.
  ok(await db.from("site_settings").update({ value: { accounts: [["Instagram", "https://www.instagram.com/"], ["Facebook", "https://www.facebook.com/"], ["X (Twitter)", "https://x.com/"]].map(([label, url]) => ({ label: `TEST ${label}`, url })) } }).eq("site_id", site).eq("key", "social").select("key"));
  const nav = (ok(await db.from("site_settings").select("value").eq("site_id", site).eq("key", "navigation").single()) as { value: object }).value;
  ok(await db.from("site_settings").update({ value: { ...nav, sister_url: "https://kelpski.github.io/spain-web/italy/", sister_label: "Buy Property in Italy" } }).eq("site_id", site).eq("key", "navigation").select("key"));
  // The drafts, each with a notice that no lawyer has checked it yet.
  ok(await db.from("pages").update({ status: "published" }).eq("site_id", site).in("slug", ["privacy", "cookies", "terms"]).select("id"));
  for (const [email, name, role] of [["owner@example.test", "TEST Owner", "owner"], ["editor@example.test", "TEST Editor", "editor"]]) {
    const { data, error } = await db.auth.admin.createUser({ email, password: process.env.TEST_PASSWORD ?? "local-test-password-1", email_confirm: true }); if (error) throw error;
    ok(await db.from("profiles").insert({ id: data.user!.id, email, full_name: name, role }).select("id"));
    if (role === "editor") ok(await db.from("user_site_access").insert({ user_id: data.user!.id, site_id: site }).select("site_id"));
  }
  const who = ["Anna Sample", "Ben Example", "Chris Placeholder", "Dana Fictional", "Eli Invented"], props = ok(await db.from("properties").select("id,title").eq("status", "available").limit(5)) as { id: string; title: string }[];
  for (const [i, name] of who.entries()) ok(await db.rpc("submit_enquiry", { p: { site_id: site, type: (["property", "requirements", "contact", "property", "seller"] as const)[i], name: `TEST ${name}`, email: `${name.split(" ")[0].toLowerCase()}@example.test`, phone: "+44 20 7946 0000", preferred_contact: "email", message: "Sample enquiry for testing.", details: i === 1 ? { property_type: "villa", budget: "2m", timeframe: "3-6" } : i === 4 ? { location: "Sample street, Palma", property_type: "apartment" } : {}, property_id: i % 3 === 0 ? props[i].id : null, source: ["instagram", "google", "direct", "instagram", "google"][i], attribution: { utm_campaign: i === 0 ? "test-campaign" : undefined }, idempotency_key: randomUUID() } }));
  console.log("Sample data loaded. Sign in with owner@example.test or editor@example.test.");
}
main().catch((e) => { console.error(e.message); process.exit(1); });

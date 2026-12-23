import { describe, expect, it, vi } from "vitest";
import { country, project, unproject } from "@/lib/geo/country";
import { parseFilters, toQuery } from "@/lib/search";
import { textsInCode } from "../../scripts/words";
import { areas as spanishAreas, faqs, guides, pages as spanishPages, regions } from "../../content/spain";
import spanishPhotos from "../../content/photos.json";
import { DEFAULTS } from "@/lib/content-schema";
import { newsletterEmail, submissionEmail } from "@/lib/email";
import { dict } from "@/lib/i18n";
import { localise, textsOf } from "@/lib/i18n/localise";
import { sayer } from "@/lib/i18n/say";
import { say, uiWords } from "@/lib/i18n/server";
import { content } from "@/lib/i18n/words-content";
import { pages } from "@/lib/i18n/words-pages";
import { spain, spainUi } from "@/lib/i18n/words-spain";
import { ui as shared } from "@/lib/i18n/words-ui";
import { BUDGETS, HEATING, LISTED, ROADS, SORTS, TIMEFRAMES, vocabulary, WATER } from "@/lib/options";
import { submissionFor } from "@/lib/submission";
vi.mock("server-only", () => ({}));

const ui = { ...shared, ...spainUi };
describe.each([["italy", [11.25, 43.77], 20, "09", "Prato", 43.95], ["spain", [2.17, 41.39], 52, "08", null, 41.7]] as const)("the map of %s", (site, [lng, lat], count, code, province, middle) => {
  it("turns a place into a point and back", () => { const p = unproject(site, ...project(site, lng, lat)); expect(p[0]).toBeCloseTo(lng, 2); expect(p[1]).toBeCloseTo(lat, 2); });
  it("has every region, inside the picture, and every region has its towns", async () => {
    const { municipalities, regionShapes } = await import("@/lib/geo/shapes"), s = regionShapes(site), { names, box: [, , W, H] } = country(site); expect(Object.keys(s).sort()).toEqual(Object.keys(names).sort()); expect(Object.keys(s)).toHaveLength(count);
    for (const { box: [x, y, w, h] } of Object.values(s)) { expect(x).toBeGreaterThanOrEqual(0); expect(y).toBeGreaterThanOrEqual(0); expect(x + w).toBeLessThanOrEqual(W); expect(y + h).toBeLessThanOrEqual(H); }
    const towns = await Promise.all(Object.keys(s).map((c) => municipalities(site, c))); expect(towns.every((t) => t.length > 4)).toBe(true); expect(new Set(towns.flat().map((t) => t.code)).size).toBe(towns.flat().length);
  });
  it("joins towns into one area and finds its middle", async () => {
    const { areaShapes, middleOf, municipalities } = await import("@/lib/geo/shapes"), codes = (await municipalities(site, code)).filter((t) => !province || t.province === province).map((t) => t.code); const { areas, rest } = await areaShapes(site, code, [{ id: "a", codes: codes.slice(0, province ? 99 : -9) }]);
    expect(areas.a.d).toMatch(/^M/); expect(rest).toMatch(/^M/); const m = await middleOf(site, codes); expect(m!.lat).toBeCloseTo(middle, 0); expect(await middleOf(site, [])).toBeNull(); expect((await areaShapes(site, "99", [])).rest).toBe("");
  });
});
it("shows the Canary Islands below the Balearics, and still knows where they are", () => { const [x, y] = project("spain", -16.5, 28.3); expect(x).toBeGreaterThan(65000); expect(y).toBeGreaterThan(58000); const [lng, lat] = unproject("spain", x, y); expect(lng).toBeCloseTo(-16.5, 2); expect(lat).toBeCloseTo(28.3, 2); });
it("Italian filters survive a round trip", () => { const q = toQuery(parseFilters({ type: "farmhouse", region: "tuscany", area: "chianti,lucca" }, "italy" as never)); expect(q).toContain("type=farmhouse"); expect(q).toContain("chianti"); });

describe("Russian, French and Spanish", () => {
  const all: Record<string, string[]> = { ...content, ...pages, ...spain, ...ui };
  it("have every text the code asks for, and the browser gets its own", () => {
    const missing = [...textsInCode()].filter(([t, browser]) => !(browser ? ui : all)[t]).map(([t]) => t); expect(missing).toEqual([]);
    for (const site of ["italy", "spain"]) { const { types, conditions, costs } = vocabulary(site), name = country(site).name; for (const t of [types, conditions].flatMap((o) => Object.values(o))) expect(ui, t).toHaveProperty([t]); for (const t of Object.values(costs)) expect(all, t).toHaveProperty([t]);
      for (const t of [`Map of ${name}`, `Back to all of ${name}`, ...Object.values(country(site).names)]) expect(ui, t).toHaveProperty([t]);
      for (const t of [`Homes for sale in ${name}`, `Sell your home in ${name}`, `Where to buy a home in ${name}`, `See on the map where in ${name} we have homes, and read what living in each place is like.`, `Guides to buying a home in ${name}`]) expect(all, t).toHaveProperty([t]); }
    for (const t of [ SORTS, BUDGETS, TIMEFRAMES].flatMap((o) => Object.values(o))) expect(ui, t).toHaveProperty([t]);
    for (const t of [WATER, HEATING, ROADS, LISTED].flatMap((o) => Object.values(o) as string[])) expect(all, t).toHaveProperty([t]);
    for (const t of textsOf(Object.values(DEFAULTS).flatMap((d) => Object.values(d)))) expect(all, t).toHaveProperty([t]);
  });
  it("cover everything the Spanish website starts with", () => {
    const texts = textsOf([Object.values(spanishAreas).map((a) => [a.summary, a.content]), Object.values(regions).map((r) => r.content), Object.values(spanishPages).map((p) => p.content), faqs.map((f) => f.slice(1)), guides.filter((g) => !g.review).map((g) => [g.title, g.excerpt, g.body]), Object.values(spanishPhotos).map((p) => p.alt)]); expect(texts.length).toBeGreaterThan(400); expect(texts.filter((t) => !all[t])).toEqual([]);
  });
  it("keep every blank and have as many forms as the language needs", () => {
    const blanks = (s: string) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort().join();
    for (const [en, list] of Object.entries(all)) { expect(list, en).toHaveLength(3); list.forEach((t, i) => { expect(t.trim(), en).not.toBe(""); expect(blanks(t), en).toBe(blanks(en)); if (en.includes("|")) expect(t.split("|"), en).toHaveLength(i ? 2 : 3); }); }
  });
  it("count the way people do", () => {
    const ru = say("ru"); expect([1, 2, 5, 21].map((n) => ru.n("{n} home|{n} homes", n))).toEqual(["1 дом", "2 дома", "5 домов", "21 дом"]); expect([1, 3, 11].map(dict("ru").search.results)).toEqual(["1 дом", "3 дома", "11 домов"]);
    expect(say("en").n("{n} home|{n} homes", 1)).toBe("1 home"); expect(say("fr").n("{n} home|{n} homes", 0)).toBe("0 maison"); expect(sayer("ru")("Not translated {x}", { x: 1 })).toBe("Not translated 1"); expect(uiWords("en", "italy")).toEqual({}); expect(uiWords("ru", "spain")).toHaveProperty("Barcelona"); expect(uiWords("ru", "spain")).not.toHaveProperty("Tuscany"); expect(uiWords("ru", "italy")).not.toHaveProperty("Barcelona");
  });
  it("replace formatted content sentence by sentence, and leave addresses alone", () => {
    const v = { body: "<h2>Water</h2><ul><li>One</li><li>Two</li></ul>", image: { path: "a/Water.webp", alt: "Water", credit: "Photo: Ann" }, href: "/areas/" };
    expect(localise(v, { Water: "Вода", Two: "Два", "/areas/": "x", "Photo:": "Фото:" })).toEqual({ body: "<h2>Вода</h2><ul><li>One</li><li>Два</li></ul>", image: { path: "a/Water.webp", alt: "Вода", credit: "Фото: Ann" }, href: "/areas/" });
  });
});
describe("homes sent in and the newsletter", () => {
  const good = { property_type: "farmhouse", location: "Near Lucca", asking_price: "€450,000", land_area: "", description: "A stone house with two floors and a garden.", name: "Ann", email: "ann@example.test", phone: "+39 000 000 000", allowed: true };
  it("reads what a seller typed, and says what is missing", () => {
    const r = submissionFor("italy").safeParse(good); expect(r.success && [r.data.asking_price, r.data.land_area]).toEqual([450000, undefined]);
    const bad = submissionFor("italy").safeParse({ ...good, property_type: "castle", description: "Short", allowed: false, bedrooms: "many" }); expect(bad.error!.issues.map((i) => i.path[0]).sort()).toEqual(["allowed", "bedrooms", "description", "property_type"]);
  });
  const c = { site: { id: "italy", name: "Buy Property in Italy" }, contact: {}, company: {} };
  it("writes to the sender in their language and to the Owner in English, without letting text act as code", () => {
    const row = { id: "1", name: "<b>Ann</b> B", email: "a@example.test", phone: "1", photo_count: 2, details: { property_type: "farmhouse", location: "<script>x</script>" } };
    const ru = submissionEmail("submission_received", { ...c, _: say("ru"), row }), own = submissionEmail("submission_notification", { ...c, _: say("ru"), row });
    expect(ru.subject).toBe("Мы получили ваш дом"); expect(ru.html).toContain('lang="ru"'); expect(own.subject).toContain("New home sent in"); for (const m of [ru, own]) expect(m.html).not.toMatch(/<script>|<b>Ann/);
  });
  it("lists new homes with a way to stop in every email", () => {
    const m = newsletterEmail("newsletter", { ...c, _: say("fr"), origin: "https://x.test", token: "t0", homes: [{ title: "Ferme", slug: "ferme", price: 100000, currency: "EUR", place: "Chianti", image: null }] });
    expect(m.subject).toBe("1 nouvelle maison: Ferme"); expect(m.html).toContain("https://x.test/fr/properties/ferme/"); expect(m.html).toContain("/fr/newsletter/?t=t0&amp;stop=1"); expect(m.text).toContain("stop=1"); expect(m.headers!["List-Unsubscribe"]).toBe("<https://x.test/api/newsletter/?stop=t0>");
    expect(newsletterEmail("newsletter_confirm", { ...c, _: say("en"), origin: "https://x.test", token: "t0" }).html).not.toContain("stop=1");
  });
});

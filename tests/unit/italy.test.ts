import { describe, expect, it, vi } from "vitest";
import { COUNTRY, project, unproject } from "@/lib/geo/italy";
import { parseFilters, toQuery } from "@/lib/search";
import { textsInCode } from "../../scripts/words";
import { ITALY_DEFAULTS } from "@/lib/content-schema-italy";
import { newsletterEmail, submissionEmail } from "@/lib/email";
import { dict } from "@/lib/i18n";
import { localise, textsOf } from "@/lib/i18n/localise";
import { sayer } from "@/lib/i18n/say";
import { say, uiWords } from "@/lib/i18n/server";
import { content } from "@/lib/i18n/words-content";
import { pages } from "@/lib/i18n/words-pages";
import { ui } from "@/lib/i18n/words-ui";
import { BUDGETS, HEATING, LISTED, ROADS, SORTS, TIMEFRAMES, vocabulary, WATER } from "@/lib/options";
import { submissionFor } from "@/lib/submission";
vi.mock("server-only", () => ({}));

describe("the map of Italy", () => {
  it("turns a place into a point and back", () => { const [lng, lat] = unproject(...project(11.25, 43.77)); expect(lng).toBeCloseTo(11.25, 2); expect(lat).toBeCloseTo(43.77, 2); });
  it("has all twenty regions, inside the picture, and every region has its towns", async () => {
    const { municipalities, regionShapes } = await import("@/lib/geo/italy-shapes"), s = regionShapes(); expect(Object.keys(s).sort()).toEqual(Array.from({ length: 20 }, (_, i) => String(i + 1).padStart(2, "0")));
    for (const { box: [x, y, w, h] } of Object.values(s)) { expect(x).toBeGreaterThanOrEqual(0); expect(y).toBeGreaterThanOrEqual(0); expect(x + w).toBeLessThanOrEqual(COUNTRY[2]); expect(y + h).toBeLessThanOrEqual(COUNTRY[3]); }
    const towns = await Promise.all(Object.keys(s).map(municipalities)); expect(towns.every((t) => t.length > 50)).toBe(true); expect(new Set(towns.flat().map((t) => t.code)).size).toBe(towns.flat().length);
  });
  it("joins towns into one area and finds its middle", async () => {
    const { areaShapes, middleOf, municipalities } = await import("@/lib/geo/italy-shapes"), codes = (await municipalities("09")).filter((t) => t.province === "Prato").map((t) => t.code); const { areas, rest } = await areaShapes("09", [{ id: "a", codes }]);
    expect(areas.a.d).toMatch(/^M/); expect(rest).toMatch(/^M/); const m = await middleOf(codes); expect(m!.lat).toBeCloseTo(43.95, 0); expect(await middleOf([])).toBeNull(); expect((await areaShapes("99", [])).rest).toBe("");
  });
});
it("Italian filters survive a round trip", () => { const q = toQuery(parseFilters({ type: "farmhouse", region: "tuscany", area: "chianti,lucca" }, "italy" as never)); expect(q).toContain("type=farmhouse"); expect(q).toContain("chianti"); });

describe("Russian, French and Spanish", () => {
  const all = { ...content, ...pages, ...ui };
  it("have every text the code asks for, and the browser gets its own", () => {
    const missing = [...textsInCode()].filter(([t, browser]) => !(browser ? ui : all)[t]).map(([t]) => t); expect(missing).toEqual([]);
    const { types, conditions } = vocabulary("italy"); for (const t of [types, conditions, SORTS, BUDGETS, TIMEFRAMES].flatMap((o) => Object.values(o))) expect(ui, t).toHaveProperty([t]);
    for (const t of [WATER, HEATING, ROADS, LISTED].flatMap((o) => Object.values(o) as string[])) expect(all, t).toHaveProperty([t]);
    for (const t of textsOf(Object.values(ITALY_DEFAULTS))) expect(all, t).toHaveProperty([t]);
  });
  it("keep every blank and have as many forms as the language needs", () => {
    const blanks = (s: string) => [...new Set(s.match(/\{\w+\}/g) ?? [])].sort().join();
    for (const [en, list] of Object.entries(all)) { expect(list, en).toHaveLength(3); list.forEach((t, i) => { expect(t.trim(), en).not.toBe(""); expect(blanks(t), en).toBe(blanks(en)); if (en.includes("|")) expect(t.split("|"), en).toHaveLength(i ? 2 : 3); }); }
  });
  it("count the way people do", () => {
    const ru = say("ru"); expect([1, 2, 5, 21].map((n) => ru.n("{n} home|{n} homes", n))).toEqual(["1 дом", "2 дома", "5 домов", "21 дом"]); expect([1, 3, 11].map(dict("ru", "italy").search.results)).toEqual(["1 дом", "3 дома", "11 домов"]);
    expect(say("en").n("{n} home|{n} homes", 1)).toBe("1 home"); expect(say("fr").n("{n} home|{n} homes", 0)).toBe("0 maison"); expect(sayer("ru")("Not translated {x}", { x: 1 })).toBe("Not translated 1"); expect(uiWords("en")).toEqual({});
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

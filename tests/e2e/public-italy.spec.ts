import AxeBuilder from "@axe-core/playwright";
import sharp from "sharp";
import { expect, test, type Page } from "@playwright/test";
import { ask, mailTo, noOverflow, ownAddress, uid, watchErrors } from "./helpers";
const HOST = "http://italy.localhost:3000", HOME = "/en/properties/test-restored-farmhouse-with-olive-grove/";
test.use({ baseURL: HOST }); const address = ownAddress();
test.beforeEach(async ({ page }) => { await page.route(/\/api\/(enquiries|submissions|newsletter)\//, (r) => r.continue({ headers: { ...r.request().headers(), ...address } })); });
const PAGES = ["/en/", "/en/properties/", "/en/properties/?view=map", HOME, "/en/areas/", "/en/tuscany/", "/en/tuscany/florence/", "/en/tuscany/chianti/", "/en/tuscany/siena-and-the-crete-senesi/", "/en/tuscany/val-dorcia/", "/en/tuscany/lucca/", "/en/tuscany/versilia-and-the-coast/", "/en/tuscany/pisa-and-the-pisan-hills/", "/en/tuscany/arezzo-and-the-valdichiana/", "/en/tuscany/maremma/", "/en/how-it-works/", "/en/blog/", "/en/blog/which-part-of-tuscany-suits-you/", "/en/sell/", "/en/about-us/", "/en/contact-us/", "/en/photo-credits/", "/ru/", "/fr/", "/es/", "/ru/properties/", "/ru/sell/", HOME.replace("/en/", "/ru/"), "/fr/tuscany/chianti/", "/es/contact-us/"];
for (const url of PAGES) test(`Italy ${url} is sound, accessible and purely Italian`, async ({ page }) => {
  const errors = watchErrors(page), r = await page.goto(url); expect(r!.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1); await noOverflow(page); expect(await page.title()).not.toMatch(/undefined|null|Spain/); expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toContain(url.split("?")[0]);
  const html = (await page.content()).replaceAll("https://kelpski.github.io/spain-web/", "").replaceAll("Buy Property in Spain", ""); expect(html.match(/Mallorca|Barcelona|Madrid|Spanish|buypropertyinspain|spain-(icon|share)|\bNIE\b|\bIBI\b|\+34|service_role|agency_id|exact_address|PLACEHOLDER/)?.[0]).toBeUndefined(); await page.waitForTimeout(500); expect(errors).toEqual([]);
  const a = await new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze(); expect(a.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.html.slice(0, 160)).join(" | ")}`)).toEqual([]);
});
test("Italy: every link leads somewhere", async ({ page, request }) => {
  const urls = new Set<string>(); for (const u of ["/en/", "/en/tuscany/", "/en/areas/"]) { await page.goto(u); for (const h of await page.locator("a[href^='/']").evaluateAll((l) => l.map((a) => a.getAttribute("href")!.split("#")[0]))) if (h) urls.add(h); }
  expect(urls.size).toBeGreaterThan(20); await Promise.all([...urls].map(async (u) => expect((await ask(request, u)).status(), u).toBe(200)));
});
const total = async (page: Page, query: string) => (await (await ask(page.request, `/api/properties/count/${query}`)).json()).total as number;
const count = (page: Page) => page.locator("#homes").getByRole("status").first();
test("Italy: the map, the filter and the list are one thing", async ({ page, isMobile }) => {
  await page.goto("/en/"); const list = page.locator("#homes article"), all = await total(page, ""), map = page.getByRole("group", { name: "Map of Italy" }); await expect(count(page)).toContainText(String(all));
  await map.getByRole("button", { name: /^Tuscany,/ }).focus(); await page.keyboard.press("Enter"); const areas = page.getByRole("group", { name: "Map: Tuscany" }); await expect(areas.getByRole("button")).toHaveCount(9);
  await areas.getByRole("button", { name: /^Maremma,/ }).focus(); await page.keyboard.press("Enter"); const n = await total(page, "?area=maremma"); expect(n).toBeGreaterThan(0); await expect(count(page)).toHaveText(new RegExp(`^${n} homes?$`)); await expect(list).toHaveCount(n);
  await expect(page.locator("#homes").getByRole("button", { name: "Remove filter: Maremma" })).toBeVisible(); if (!isMobile) { await expect(page.locator(".it-line")).toBeVisible(); await expect(page.getByRole("combobox", { name: "Where" })).toHaveValue("maremma"); }
  await page.locator("#homes").getByRole("button", { name: "Remove filter: Maremma" }).click(); await expect(count(page)).toContainText(String(all)); await expect(map).toBeVisible();
  await page.locator(".it-map .quiet").nth(2).click({ force: true }); await expect(page.getByText(/^No homes here yet\./)).toBeVisible();
});
test("Italy: rooms and amenities narrow the same list, exactly as the search page counts them", async ({ page }) => {
  await page.goto("/en/"); const list = page.locator("#homes"); await list.getByRole("button", { name: /filters/i }).first().click(); const d = page.getByRole("dialog"); await expect(d).toBeVisible();
  for (const [group, pick] of [["Bedrooms", "3+"], ["Bathrooms", "2+"]]) await d.getByRole("group", { name: group }).getByText(pick, { exact: true }).click();
  const feature = d.getByRole("group", { name: "Features" }).locator("label").first(), slug = (await feature.innerText()).trim(); await feature.click(); const n = Number((await d.getByRole("button", { name: /^Show / }).innerText()).match(/\d+/)?.[0] ?? 0); await d.getByRole("button", { name: /^(Show|No)/ }).click(); await expect(d).toBeHidden();
  await expect(list.getByRole("button", { name: `Remove filter: ${slug}` })).toBeVisible(); await expect(list.locator("article")).toHaveCount(Math.min(n, 6)); const q = await page.evaluate(() => location.search); expect(q).toMatch(/beds=3/); expect(q).toMatch(/baths=2/); expect(await total(page, q)).toBe(n);
  await list.locator("article a").first().click(); await expect(page).toHaveURL(/\/properties\/[a-z]/); await page.goBack(); await expect(list.getByRole("button", { name: `Remove filter: ${slug}` })).toBeVisible(); await list.getByRole("button", { name: "Clear all filters" }).click(); await expect(count(page)).toContainText(String(await total(page, "")));
});
test("Italy: some homes first, the rest on request", async ({ page }) => {
  await page.goto("/en/"); const all = await total(page, ""), list = page.locator("#homes article"); await expect(list).toHaveCount(Math.min(6, all)); expect(all).toBeGreaterThan(6);
  await page.getByRole("button", { name: "Show more homes" }).click(); await expect(list).toHaveCount(Math.min(12, all)); await expect(list.nth(6).getByRole("link").first()).toBeFocused();
  await list.nth(6).getByRole("link").first().click(); await expect(page).toHaveURL(/\/properties\/[a-z]/); await page.goBack(); await expect(list).toHaveCount(Math.min(12, all)); await page.locator("header").getByRole("link").first().click(); await expect(list).toHaveCount(Math.min(6, all));
});
test("Italy: every page exists in four languages and the switch keeps the place", async ({ page, request, isMobile }) => {
  await page.goto("/en/tuscany/chianti/"); if (isMobile) await page.getByRole("button", { name: "Menu" }).click(); else await page.getByRole("button", { name: /Language/ }).click();
  await (isMobile ? page.getByRole("dialog").getByRole("link", { name: "Русский" }) : page.getByRole("menuitem", { name: "Русский" })).click(); await expect(page).toHaveURL(/\/ru\/tuscany\/chianti\/$/); await expect(page.locator("html")).toHaveAttribute("lang", "ru"); await expect(page.locator("h1")).toHaveText(/[А-Яа-я]/); expect(await page.locator('link[rel=canonical]').getAttribute("href")).toContain("/ru/tuscany/chianti/"); expect(await page.locator('link[rel=alternate][hreflang]').count()).toBeGreaterThanOrEqual(4);
  await page.locator("header").getByRole("link").first().click(); await expect(page).toHaveURL(/\/ru\/$/); await expect(page.locator("#homes")).toContainText(/\d+ (дом|дома|домов)/);
  for (const [l, word] of [["fr", "maisons"], ["es", "casas"]]) expect(await (await ask(request, `/${l}/`)).text()).toContain(word); expect((await ask(request, "/de/")).status()).toBe(404); expect((await request.get("http://localhost:3000/ru/")).url()).toBe("http://localhost:3000/en/"); // the Spanish website is English only
});
test("Italy: the bottom of the page", async ({ page }) => {
  await page.goto("/en/"); const f = page.locator("footer"); await expect(f.getByRole("link", { name: /Buy Property in Spain/ })).toHaveAttribute("href", "https://kelpski.github.io/spain-web/"); await expect(f.getByRole("link", { name: /Instagram/ })).toHaveCount(2); for (const n of [/Facebook/, /(Twitter|X)/]) await expect(f.getByRole("link", { name: n }).first()).toBeVisible();
  await expect(f.getByRole("link", { name: /info@buypropertyinitaly\.eu/ })).toBeVisible();
});
test("Italy: the newsletter starts only after the button in the email, and stops with one", async ({ page }) => {
  const email = `news-${uid()}@example.test`; await page.goto("/fr/"); const f = page.locator("footer form"); await f.locator("button").click(); await expect(f.getByRole("alert")).toBeVisible(); await f.locator("[name=email]").fill(email); await f.locator("button").click(); await expect(page.locator("footer").getByRole("status")).toBeVisible();
  await expect.poll(async () => (await mailTo(email)).length).toBe(1); const m = (await mailTo(email))[0], link = m.html!.match(/href="([^"]*newsletter\/\?t=[^"]+)"/)![1].replaceAll("&amp;", "&"); expect(m.html).toContain('lang="fr"');
  const path = new URL(link).pathname + new URL(link).search; await page.goto(path); await page.locator("main button").click(); await expect(page.locator("main").getByRole("status")).toBeVisible(); await page.goto(`${path}&stop=1`); await page.locator("main button").click(); await expect(page.locator("main").getByRole("status")).toBeVisible();
  await page.goto("/en/newsletter/?t=11111111-1111-4111-8111-111111111111"); await page.locator("main button").click(); await expect(page.locator("main").getByRole("alert")).toContainText("no longer works");
});
test("Italy: someone offers their home, with photographs", async ({ page }) => {
  const email = `sell-${uid()}@example.test`; await page.goto("/ru/sell/"); const f = page.locator("main form"); await f.locator("button[type=submit]").click(); await expect(f.getByRole("alert")).toContainText(/[А-Яа-я]/); await expect(f.locator("[name=property_type]")).toBeFocused();
  await f.locator("[name=property_type]").selectOption("farmhouse"); await f.locator("[name=location]").fill("Lucca"); await f.locator("[name=asking_price]").fill("450.000"); await f.locator("[name=description]").fill("A stone farmhouse with a garden and a well."); await f.locator("[name=features]").first().check();
  await f.locator("input[type=file]").setInputFiles([{ name: "a.jpg", mimeType: "image/jpeg", buffer: await sharp({ create: { width: 1600, height: 1200, channels: 3, background: "#357" } }).jpeg().toBuffer() }, { name: "tiny.png", mimeType: "image/png", buffer: await sharp({ create: { width: 100, height: 80, channels: 3, background: "#357" } }).png().toBuffer() }]); await expect(f.locator("li img")).toHaveCount(1); await expect(f.getByRole("alert").first()).toBeVisible();
  await f.locator("[name=name]").fill("TEST Seller"); await f.locator("[name=email]").fill(email); await f.locator("[name=phone]").fill("+39 000 000 0000"); await f.locator("[name=allowed]").check(); await f.locator("button[type=submit]").click(); await expect(page.locator("main").getByRole("status")).toContainText(email); await expect(page.locator("main").getByRole("status")).not.toContainText(/не дошл/);
  await expect.poll(async () => (await mailTo(email)).length).toBe(1); expect((await mailTo(email))[0].html).toContain('lang="ru"'); expect(await (await ask(page.request, "/en/properties/")).text()).not.toContain("TEST Seller");
});
test("Italy: a home shows what matters here, and an enquiry is answered in the right name", async ({ page, isMobile }) => {
  const email = `it-${uid()}@example.test`; await page.goto(HOME); const main = page.locator("main"); for (const t of ["Olive grove", "0.9 ha", "Private well", "Gravel road, 900 m unpaved", "Bread oven", "Energy class"]) await expect(main).toContainText(t);
  if (isMobile) await page.locator("a[href='#enquire']:visible").last().click();
  const form = page.locator("form:visible").filter({ has: page.locator("[name=email]") }).first(); await form.locator("button[type=submit]").click(); await expect(form.getByText("Enter your name")).toBeVisible();
  await form.locator("[name=name]").fill("TEST Buyer"); await form.locator("[name=email]").fill(email); await form.locator("button[type=submit]").click(); await expect(page.getByText(email).first()).toBeVisible();
  await expect.poll(async () => (await mailTo(email)).length).toBe(1); const m = (await mailTo(email))[0]; expect(m.html).toContain("IT-0001"); expect(`${m.html}${m.from}${m.subject}`).not.toMatch(/Spain|0f4c5c/i); expect(m.html).toMatch(/Italy/);
});
const type = (page: Page, name: string, v: string) => page.locator(`main form [name=${name}]`).first().fill(v);
for (const [what, url, more] of [
  ["contact", "/en/contact-us/", async (p: Page) => type(p, "message", "Hello")],
] as const) test(`Italy: the ${what} form arrives`, async ({ page }) => { const email = `it-${what}-${uid()}@example.test`; await page.goto(url); await type(page, "email", email); await more(page); await type(page, "name", "TEST Person"); await page.locator("main form:has([name=email]) button[type=submit]").first().click(); await expect(page.getByText(email).first()).toBeVisible(); await expect.poll(async () => (await mailTo(email)).length).toBe(1); });
test("Italy: search filters, map and photographs", async ({ page }) => {
  await page.goto("/en/properties/?type=farmhouse"); expect(await page.locator("main article").count()).toBe(await total(page, "?type=farmhouse")); await page.goto("/en/properties/?view=map"); await expect(page.locator(".maplibregl-marker").first()).toBeVisible({ timeout: 15_000 });
  await page.goto(HOME); const open = page.locator("button[aria-label^='Open photograph 1 ']:visible"); await open.click(); await expect(page.getByRole("dialog")).toBeVisible(); await page.keyboard.press("ArrowRight"); await expect(page.getByRole("dialog")).toContainText("2"); await page.keyboard.press("Escape"); await expect(open).toBeFocused();
});
test("Italy: the menu works on a phone", async ({ page, isMobile }) => { test.skip(!isMobile); await page.goto("/en/"); await page.getByRole("button", { name: "Menu" }).click();
  const menu = page.getByRole("dialog"), areas = menu.getByRole("button", { name: "Locations" }), tuscany = menu.getByRole("link", { name: "Tuscany" }); await expect(tuscany).toHaveCount(0); await expect(menu.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("href", "https://wa.me/37128272328"); await expect(menu.getByRole("link", { name: "info@buypropertyinitaly.eu" })).toBeVisible();
  const a = await new AxeBuilder({ page: page as never }).include("[role=dialog]").analyze(); expect(a.violations.map((v) => v.id)).toEqual([]);
  await areas.click(); await expect(tuscany).toBeVisible(); await areas.click(); await expect(tuscany).toHaveCount(0); await areas.click(); await tuscany.click(); await expect(page).toHaveURL(/\/en\/tuscany\//); await expect(page.getByRole("dialog")).toBeHidden(); });
test.describe("Italian addresses", () => {
  test.skip(({ isMobile }) => !!isMobile, "The same on every screen");
  test("each website answers only for itself", async ({ request }) => {
    for (const u of ["/en/mallorca/", "/en/properties/test-villa-with-garden-and-pool/", "/en/nothing-here/", "/en/umbria-nothing/", "/en/tuscany/nothing/", "/s/italy/en/"]) expect((await ask(request, u)).status(), u).toBe(404);
    for (const u of ["/en/tuscany/", HOME, "/en/blog/which-part-of-tuscany-suits-you/"]) expect((await request.get(`http://localhost:3000${u}`)).status(), u).toBe(404);
    expect(await (await request.get("http://localhost:3000/en/")).text()).not.toMatch(/Tuscany|Chianti|italy-icon/);
  });
  test("drafts for legal advisers stay private", async ({ request }) => { const t = await (await ask(request, "/en/blog/")).text(); expect(t).not.toMatch(/costs of buying|Taxes and yearly|step by step/); });
  test("the sitemap and addresses use the Italian website", async ({ request }) => { const t = await (await ask(request, "/sitemap.xml")).text(); expect(t).toContain("/en/tuscany/chianti/"); expect(t).toContain(HOME); expect(t).not.toMatch(/mallorca|\/\/localhost/); });
});

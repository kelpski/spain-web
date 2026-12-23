import { readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import sharp from "sharp";
import { expect, test, type Page } from "@playwright/test";
import { GATEWAY, mailTo, noOverflow, ownAddress, uid, watchErrors } from "./helpers";
test.beforeEach(async ({ page }) => { await page.route(/\/api\/(enquiries|submissions|newsletter)\//, (r) => r.continue({ headers: { ...r.request().headers(), ...address } })); }); const address = ownAddress(), HOME = "/en/properties/test-finca-with-mountain-views/";
const PAGES = ["/en/", "/en/properties/", "/en/properties/?view=map", HOME, "/en/areas/", "/en/barcelona/", "/en/barcelona/eixample/", "/en/barcelona/old-town/", "/en/madrid/", "/en/madrid/salamanca/", "/en/mallorca/", "/en/mallorca/palma/", "/en/mallorca/port-dandratx/", "/en/mallorca/pollenca/", "/en/how-it-works/", "/en/blog/", "/en/blog/barcelona-madrid-or-mallorca/", "/en/sell/", "/en/about-us/", "/en/contact-us/", "/en/photo-credits/", "/ru/", "/fr/", "/es/", "/ru/properties/", "/ru/areas/", "/ru/sell/", HOME.replace("/en/", "/ru/"), "/fr/madrid/salamanca/", "/es/barcelona/", "/es/contact-us/"];
for (const url of PAGES) test(`Spain ${url} is sound, accessible and purely Spanish`, async ({ page }) => {
  const errors = watchErrors(page), r = await page.goto(url); expect(r!.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1); await noOverflow(page); expect(await page.title()).not.toMatch(/undefined|null|Italy/); expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toContain(url.split("?")[0]);
  const html = (await page.content()).replaceAll("https://kelpski.github.io/spain-web/italy/", "").replaceAll("Buy Property in Italy", ""); expect(html.match(/Tuscany|Chianti|Italian|buypropertyinitaly|italy-(icon|share)|\bIMU\b|codice fiscale|\+39|service_role|agency_id|exact_address|Sample data|PLACEHOLDER/)?.[0]).toBeUndefined(); await page.waitForTimeout(500); expect(errors).toEqual([]);
  const a = await new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze(); expect(a.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.html.slice(0, 160)).join(" | ")}`)).toEqual([]);
});
test("Spain: every link leads somewhere", async ({ page, request }) => {
  const urls = new Set<string>(); for (const u of ["/en/", "/en/mallorca/", "/en/areas/"]) { await page.goto(u); for (const h of await page.locator("a[href^='/']").evaluateAll((l) => l.map((a) => a.getAttribute("href")!.split("#")[0]))) if (h) urls.add(h); }
  expect(urls.size).toBeGreaterThan(20); await Promise.all([...urls].map(async (u) => expect((await request.get(u)).status(), u).toBe(200)));
});
const total = async (page: Page, query: string) => (await (await page.request.get(`/api/properties/count/${query}`)).json()).total as number;
const count = (page: Page) => page.locator("#homes").getByRole("status").first();
test("Spain: the map, the filter and the list are one thing", async ({ page, isMobile }) => {
  await page.goto("/en/"); const list = page.locator("#homes article"), all = await total(page, ""), map = page.getByRole("group", { name: "Map of Spain" }); await expect(count(page)).toContainText(String(all));
  await map.getByRole("button", { name: /^Mallorca,/ }).focus(); await page.keyboard.press("Enter"); const areas = page.getByRole("group", { name: "Map: Mallorca" }); await expect(areas.getByRole("button")).toHaveCount(8);
  await areas.getByRole("button", { name: /^Santa Ponsa,/ }).focus(); await page.keyboard.press("Enter"); const n = await total(page, "?area=santa-ponsa"); expect(n).toBeGreaterThan(0); await expect(count(page)).toHaveText(new RegExp(`^${n} homes?$`)); await expect(list).toHaveCount(n);
  await expect(page.locator("#homes").getByRole("button", { name: "Remove filter: Santa Ponsa" })).toBeVisible(); if (!isMobile) { await expect(page.locator(".it-line")).toBeVisible(); await expect(page.getByRole("combobox", { name: "Where" })).toHaveValue("santa-ponsa"); }
  await page.locator("#homes").getByRole("button", { name: "Remove filter: Santa Ponsa" }).click(); await expect(count(page)).toContainText(String(all)); await expect(map).toBeVisible();
  await page.locator(".it-map .quiet").nth(2).click({ force: true }); await expect(page.getByText(/^No homes here yet\./)).toBeVisible();
});
test("Spain: rooms and amenities narrow the same list, exactly as the search page counts them", async ({ page }) => {
  await page.goto("/en/"); const list = page.locator("#homes"); await list.getByRole("button", { name: /filters/i }).first().click(); const d = page.getByRole("dialog"); await expect(d).toBeVisible();
  for (const [group, pick] of [["Bedrooms", "3+"], ["Bathrooms", "2+"]]) await d.getByRole("group", { name: group }).getByText(pick, { exact: true }).click();
  const feature = d.getByRole("group", { name: "Features" }).locator("label").first(), slug = (await feature.innerText()).trim(); await feature.click(); const n = Number((await d.getByRole("button", { name: /^Show / }).innerText()).match(/\d+/)?.[0] ?? 0); await d.getByRole("button", { name: /^(Show|No)/ }).click(); await expect(d).toBeHidden();
  await expect(list.getByRole("button", { name: `Remove filter: ${slug}` })).toBeVisible(); await expect(list.locator("article")).toHaveCount(Math.min(n, 6)); const q = await page.evaluate(() => location.search); expect(q).toMatch(/beds=3/); expect(q).toMatch(/baths=2/); expect(await total(page, q)).toBe(n);
  await list.locator("article a").first().click(); await expect(page).toHaveURL(/\/properties\/[a-z]/); await page.goBack(); await expect(list.getByRole("button", { name: `Remove filter: ${slug}` })).toBeVisible(); await list.getByRole("button", { name: "Clear all filters" }).click(); await expect(count(page)).toContainText(String(await total(page, "")));
});
test("Spain: some homes first, the rest on request", async ({ page }) => {
  await page.goto("/en/"); const all = await total(page, ""), list = page.locator("#homes article"); await expect(list).toHaveCount(Math.min(6, all)); expect(all).toBeGreaterThan(6);
  await page.getByRole("button", { name: "Show more homes" }).click(); await expect(list).toHaveCount(Math.min(12, all)); await expect(list.nth(6).getByRole("link").first()).toBeFocused();
  await list.nth(6).getByRole("link").first().click(); await expect(page).toHaveURL(/\/properties\/[a-z]/); await page.goBack(); await expect(list).toHaveCount(Math.min(12, all)); await page.locator("header").getByRole("link").first().click(); await expect(list).toHaveCount(Math.min(6, all));
});
test("Spain: every page exists in four languages and the switch keeps the place", async ({ page, request, isMobile }) => {
  await page.goto("/en/mallorca/palma/"); if (isMobile) await page.getByRole("button", { name: "Menu" }).click(); else await page.getByRole("button", { name: /Language/ }).click();
  await (isMobile ? page.getByRole("dialog").getByRole("link", { name: "Русский" }) : page.getByRole("menuitem", { name: "Русский" })).click(); await expect(page).toHaveURL(/\/ru\/mallorca\/palma\/$/); await expect(page.locator("html")).toHaveAttribute("lang", "ru"); await expect(page.locator("h1")).toHaveText(/[А-Яа-я]/); expect(await page.locator('link[rel=canonical]').getAttribute("href")).toContain("/ru/mallorca/palma/"); expect(await page.locator('link[rel=alternate][hreflang]').count()).toBeGreaterThanOrEqual(4);
  await page.locator("header").getByRole("link").first().click(); await expect(page).toHaveURL(/\/ru\/$/); await expect(page.locator("#homes")).toContainText(/\d+ (дом|дома|домов)/);
  for (const [l, word] of [["fr", "logement"], ["es", "casas"]]) expect(await (await request.get(`/${l}/`)).text()).toContain(word); expect((await request.get("/de/")).status()).toBe(404);
});
test("Spain: the bottom of the page", async ({ page }) => {
  await page.goto("/en/"); const f = page.locator("footer"); await expect(f.getByRole("link", { name: /Buy Property in Italy/ })).toHaveAttribute("href", "https://kelpski.github.io/spain-web/italy/"); await expect(f.getByRole("link", { name: /Instagram/ })).toHaveCount(1); for (const n of [/Facebook/, /(Twitter|X)/]) await expect(f.getByRole("link", { name: n }).first()).toBeVisible();
  await expect(f.getByRole("link", { name: /info@buypropertyinspain\.eu/ })).toBeVisible();
});
test("Spain: the newsletter starts only after the button in the email, and stops with one", async ({ page }) => {
  const email = `news-${uid()}@example.test`; await page.goto("/fr/"); const f = page.locator("footer form"); await f.locator("button").click(); await expect(f.getByRole("alert")).toBeVisible(); await f.locator("[name=email]").fill(email); await f.locator("button").click(); await expect(page.locator("footer").getByRole("status")).toBeVisible();
  await expect.poll(async () => (await mailTo(email)).length).toBe(1); const m = (await mailTo(email))[0], link = m.html!.match(/href="([^"]*newsletter\/\?t=[^"]+)"/)![1].replaceAll("&amp;", "&"); expect(m.html).toContain('lang="fr"');
  const path = new URL(link).pathname + new URL(link).search; await page.goto(path); await page.locator("main button").click(); await expect(page.locator("main").getByRole("status")).toBeVisible(); await page.goto(`${path}&stop=1`); await page.locator("main button").click(); await expect(page.locator("main").getByRole("status")).toBeVisible();
  await page.goto("/en/newsletter/?t=11111111-1111-4111-8111-111111111111"); await page.locator("main button").click(); await expect(page.locator("main").getByRole("alert")).toContainText("no longer works");
});
test("Spain: someone offers their home, with photographs", async ({ page }) => {
  const email = `sell-${uid()}@example.test`; await page.goto("/ru/sell/"); const f = page.locator("main form"); await f.locator("button[type=submit]").click(); await expect(f.getByRole("alert")).toContainText(/[А-Яа-я]/); await expect(f.locator("[name=property_type]")).toBeFocused();
  await f.locator("[name=property_type]").selectOption("country-house"); await f.locator("[name=location]").fill("Pollença"); await f.locator("[name=asking_price]").fill("450.000"); await f.locator("[name=description]").fill("A stone finca with a garden and a well."); await f.locator("[name=features]").first().check();
  await f.locator("input[type=file]").setInputFiles([{ name: "a.jpg", mimeType: "image/jpeg", buffer: await sharp({ create: { width: 1600, height: 1200, channels: 3, background: "#357" } }).jpeg().toBuffer() }, { name: "tiny.png", mimeType: "image/png", buffer: await sharp({ create: { width: 100, height: 80, channels: 3, background: "#357" } }).png().toBuffer() }]); await expect(f.locator("li img")).toHaveCount(1); await expect(f.getByRole("alert").first()).toBeVisible();
  await f.locator("[name=name]").fill("TEST Seller"); await f.locator("[name=email]").fill(email); await f.locator("[name=phone]").fill("+34 600 000 000"); await f.locator("[name=allowed]").check(); await f.locator("button[type=submit]").click(); await expect(page.locator("main").getByRole("status")).toContainText(email); await expect(page.locator("main").getByRole("status")).not.toContainText(/не дошл/);
  await expect.poll(async () => (await mailTo(email)).length).toBe(1); expect((await mailTo(email))[0].html).toContain('lang="ru"'); expect(await (await page.request.get("/en/properties/")).text()).not.toContain("TEST Seller");
});
test("Spain: a country house shows its land and how it works", async ({ page }) => { await page.goto(HOME); for (const t of ["1.45 ha", "Olive grove", "4,000 m²", "Private well", "Gravel road, 500 m unpaved", "Tool store"]) await expect(page.locator("main")).toContainText(t); });
test("Spain: old addresses in Russian and French keep their language", async ({ request }) => { for (const l of ["ru", "fr"]) { const r = await request.get(`/${l}/`, { maxRedirects: 0 }); expect(r.status()).toBe(200); } });
test("a search without results offers a way on", async ({ page }) => { await page.goto("/en/properties/?minPrice=90000000"); await expect(page.locator("main")).toContainText(/no homes|nothing|0 /i); expect(await page.locator("main a[href*='/en/properties/']").count()).toBeGreaterThan(0); });
test("the map shows its homes", async ({ page }) => { await page.goto("/en/properties/?view=map"); await expect(page.locator(".maplibregl-canvas")).toBeVisible(); await expect(page.locator(".maplibregl-marker").first()).toBeVisible({ timeout: 15_000 }); });
test("photographs open, move by keyboard and give focus back", async ({ page }) => {
  await page.goto("/en/properties/test-villa-with-garden-and-pool/"); const open = page.locator("button[aria-label^='Open photograph 1 ']:visible"); await open.click(); const d = page.getByRole("dialog"); await expect(d).toBeVisible();
  await page.keyboard.press("ArrowRight"); await expect(d).toContainText("2"); await page.keyboard.press("Escape"); await expect(d).toBeHidden(); await expect(open).toBeFocused();
});
test("an enquiry is checked, saved once and answered by email", async ({ page, isMobile }) => {
  const email = `buyer-${uid()}@example.test`; await page.goto("/en/properties/test-villa-with-garden-and-pool/?utm_source=instagram&utm_campaign=e2e");
  if (isMobile) { await page.locator("a[href='#enquire']:visible").last().click(); }
  const form = page.locator("form:visible").filter({ has: page.getByLabel(/name/i) }).first(), send = form.locator("button[type=submit]");
  await form.getByLabel(/name/i).fill(""); await send.click(); await expect(form.getByText("Enter your name")).toBeVisible(); await expect(form.getByLabel(/name/i)).toBeFocused();
  await form.getByLabel(/name/i).fill("TEST Buyer"); await form.locator("input[name=email]").fill(email); await form.getByLabel(/message/i).fill("Is it still available?"); await send.dblclick();
  await expect(page.getByText(email).first()).toBeVisible();
  await expect.poll(async () => (await mailTo(email)).length).toBe(1); const m = (await mailTo(email))[0]; expect(m.html).toContain("ES-0001"); expect(m.html).not.toContain("Sample data");
  await expect.poll(async () => (await mailTo("owner@example.test")).filter((x) => x.html?.includes(email)).length).toBe(1);
});
const type = (page: Page, name: string, v: string) => page.locator(`main form [name=${name}]`).first().fill(v);
for (const [what, url, more] of [
  ["contact", "/en/contact-us/", async (p: Page) => type(p, "message", "Hello")],
  ["requirements", "/en/mallorca/", async (p: Page) => { await p.locator("main select[name=budget]").selectOption({ index: 2 }); }],
] as const) test(`the ${what} form arrives`, async ({ page }) => { const email = `${what}-${uid()}@example.test`; await page.goto(url); await type(page, "email", email); await more(page); await type(page, "name", "TEST Person"); await page.locator("main form:has([name=email]) button[type=submit]").first().click(); await expect(page.getByText(email).first()).toBeVisible(); await expect.poll(async () => (await mailTo(email)).length).toBe(1); });
test("a failed connection keeps what was typed", async ({ page }) => {
  await page.goto("/en/contact-us/"); await page.unroute("**/api/enquiries/"); await page.route("**/api/enquiries/", (r) => r.abort()); const f = page.locator("main form").first(); await f.getByLabel(/name/i).fill("TEST Kept"); await f.locator("input[name=email]").fill("kept@example.test"); await f.getByLabel(/message/i).fill("Still here"); await f.locator("button[type=submit]").click();
  await expect(f.getByRole("alert")).toBeVisible(); await expect(f.getByLabel(/message/i)).toHaveValue("Still here");
});
test("a sold home stays online without a form", async ({ page }) => { await page.goto("/en/properties/test-sold-apartment-on-the-bay/"); await expect(page.locator("main")).toContainText(/sold/i); await expect(page.locator("main form input[name=email]")).toHaveCount(0); });
test("cookie choices: nothing optional loads before consent", async ({ page }) => { const seen: string[] = []; page.on("request", (r) => { const h = new URL(r.url()).host; if (!/^(localhost:3000|127\.0\.0\.1:54321)$/.test(h) && !r.url().startsWith("data:") && !r.url().startsWith("blob:")) seen.push(r.url()); }); await page.goto("/en/"); await page.waitForTimeout(500); expect(seen).toEqual([]); });
test("Spain: the menu works on a phone", async ({ page, isMobile }) => { test.skip(!isMobile); await page.goto("/en/"); await page.getByRole("button", { name: "Menu" }).click();
  const menu = page.getByRole("dialog"), areas = menu.getByRole("button", { name: "Locations" }), mallorca = menu.getByRole("link", { name: "Mallorca" }); await expect(mallorca).toHaveCount(0); await expect(menu.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("href", "https://wa.me/37128272328"); await expect(menu.getByRole("link", { name: "info@buypropertyinspain.eu" })).toBeVisible();
  const a = await new AxeBuilder({ page: page as never }).include("[role=dialog]").analyze(); expect(a.violations.map((v) => v.id)).toEqual([]);
  await areas.click(); await expect(mallorca).toBeVisible(); await areas.click(); await expect(mallorca).toHaveCount(0); await areas.click(); await mallorca.click(); await expect(page).toHaveURL(/\/en\/mallorca\//); await expect(page.getByRole("dialog")).toBeHidden(); });
test.describe("addresses", () => {
  test.skip(({ isMobile }) => !!isMobile, "The same on every screen");
  test("all 89 addresses of the old website lead somewhere in one step", async ({ request }) => {
    const old = readFileSync("tests/support/legacy-urls.txt", "utf8").split("\n").filter(Boolean); expect(old.length).toBeGreaterThanOrEqual(89);
    await Promise.all(old.map(async (u) => { const p = new URL(u).pathname, r = await request.get(p, { maxRedirects: 0 }); if (r.status() === 200 || r.status() === 410) return; expect([301, 302], p).toContain(r.status()); const to = r.headers().location, end = await request.get(to, { maxRedirects: 0 }); expect(end.status(), `${p} → ${to}`).toBe(200); }));
  });
  test("unknown pages answer 404, removed ones 410", async ({ request }) => { for (const u of ["/en/nothing-here/", "/en/properties/not-a-home/", "/en/mallorca/not-an-area/", "/en/blog/nothing/", "/de/", "/en/valencia/", "/s/spain/en/x/"]) expect((await request.get(u)).status(), u).toBe(404); });
  test("the Italian address never shows Spanish content", async ({ request }) => { const h = { host: "italy.localhost" }; const r = await request.get("/en/", { headers: h }), t = await r.text(); expect(t).not.toMatch(/Mallorca|buypropertyinspain/i); expect((await request.get("/en/properties/test-villa-with-garden-and-pool/", { headers: h })).status()).toBe(404); });
  test("a test website stays out of search engines", async ({ request }) => { expect(await (await request.get("/robots.txt")).text()).toMatch(/Disallow: \//); expect(await (await request.get("/sitemap.xml")).text()).toContain("/en/properties/"); });
  test("security headers are set and scheduled jobs are closed", async ({ request }) => { const r = await request.get("/en/"); for (const h of ["content-security-policy", "x-content-type-options", "referrer-policy", "x-frame-options"]) expect(r.headers()[h], h).toBeTruthy(); for (const u of ["/api/cron/email/", "/api/cron/daily/"]) expect((await request.get(u)).status()).toBe(401); });
  test("messages are limited and tampering is refused", async ({ request }) => {
    const headers = ownAddress(), body = (n: number) => ({ type: "contact", fields: { name: "TEST Many", email: `many-${uid()}@example.test`, message: `m${n}` }, idempotency_key: crypto.randomUUID() }), send = (data: object) => request.post("/api/enquiries/", { headers: { ...headers, origin: "http://localhost:3000" }, data });
    expect((await send({ ...body(0), idempotency_key: "x" })).status()).toBeGreaterThanOrEqual(400); for (let i = 0; i < 5; i++) expect((await send(body(i))).status()).toBeLessThan(300); expect((await send(body(6))).status()).toBe(429);
    expect((await request.post("/api/enquiries/", { headers: { ...ownAddress(), origin: "https://evil.example" }, data: body(1) })).status()).toBe(403);
  });
  test("an email outage loses nothing", async ({ request }) => {
    const email = `outage-${uid()}@example.test`; await fetch(`${GATEWAY}/_dev/mail-outage?on=1`);
    try { expect((await request.post("/api/enquiries/", { headers: { ...ownAddress(), origin: "http://localhost:3000" }, data: { type: "contact", fields: { name: "TEST Outage", email, message: "hi" }, idempotency_key: crypto.randomUUID() } })).status()).toBeLessThan(300); await new Promise((r) => setTimeout(r, 1500)); expect(await mailTo(email)).toEqual([]); } finally { await fetch(`${GATEWAY}/_dev/mail-outage?on=0`); }
  });
});

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { ask, mailTo, noOverflow, ownAddress, uid, watchErrors } from "./helpers";
const HOST = "http://italy.localhost:3000", HOME = "/en/properties/test-restored-farmhouse-with-olive-grove/";
test.use({ baseURL: HOST }); const address = ownAddress();
test.beforeEach(async ({ page }) => { await page.route("**/api/enquiries/", (r) => r.continue({ headers: { ...r.request().headers(), ...address } })); });
const PAGES = ["/en/", "/en/properties/", "/en/properties/?view=map", HOME, "/en/areas/", "/en/tuscany/", "/en/tuscany/florence/", "/en/tuscany/chianti/", "/en/tuscany/siena-and-the-crete-senesi/", "/en/tuscany/val-dorcia/", "/en/tuscany/lucca/", "/en/tuscany/versilia-and-the-coast/", "/en/tuscany/pisa-and-the-pisan-hills/", "/en/tuscany/arezzo-and-the-valdichiana/", "/en/tuscany/maremma/", "/en/how-it-works/", "/en/blog/", "/en/blog/which-part-of-tuscany-suits-you/", "/en/sell/", "/en/about-us/", "/en/contact-us/", "/en/photo-credits/"];
for (const url of PAGES) test(`Italy ${url} is sound, accessible and purely Italian`, async ({ page }) => {
  const errors = watchErrors(page), r = await page.goto(url); expect(r!.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1); await noOverflow(page); expect(await page.title()).not.toMatch(/undefined|null|Spain/); expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toContain(url.split("?")[0]);
  const html = await page.content(); expect(html.match(/Mallorca|Barcelona|Madrid|Spanish|buypropertyinspain|spain-(icon|share)|\bNIE\b|\bIBI\b|\+34|service_role|agency_id|exact_address|PLACEHOLDER/)?.[0]).toBeUndefined(); await page.waitForTimeout(500); expect(errors).toEqual([]);
  const a = await new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze(); expect(a.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.html.slice(0, 160)).join(" | ")}`)).toEqual([]);
});
test("Italy: every link leads somewhere", async ({ page, request }) => {
  const urls = new Set<string>(); for (const u of ["/en/", "/en/tuscany/", "/en/areas/"]) { await page.goto(u); for (const h of await page.locator("a[href^='/']").evaluateAll((l) => l.map((a) => a.getAttribute("href")!.split("#")[0]))) if (h) urls.add(h); }
  expect(urls.size).toBeGreaterThan(20); await Promise.all([...urls].map(async (u) => expect((await ask(request, u)).status(), u).toBe(200)));
});
const total = async (page: Page, query: string) => (await (await ask(page.request, `/api/properties/count/${query}`)).json()).total as number;
test("Italy: the map opens a region, then an area, and the search follows", async ({ page, isMobile }) => {
  await page.goto("/en/"); const map = page.getByRole("group", { name: "Map of Italy" }), place = page.getByRole("search").getByLabel("Place"); await expect(place).toHaveValue("r:tuscany");
  await map.getByRole("button", { name: /^Tuscany,/ }).focus(); await page.keyboard.press("Enter"); const areas = page.getByRole("group", { name: "Map of Tuscany" }); await expect(areas.getByRole("button")).toHaveCount(9);
  await areas.getByRole("button", { name: /^Maremma,/ }).focus(); await page.keyboard.press("Enter"); await expect(place).toHaveValue("a:tuscany:maremma"); await expect(page.getByRole("heading", { name: "Maremma", exact: true }).first()).toBeVisible();
  if (!isMobile) await expect(page.locator(".it-line")).toBeVisible();
  const n = Number((await page.getByRole("search").getByRole("button").innerText()).match(/\d+/)![0]); await page.getByRole("search").getByRole("button").click(); await expect(page).toHaveURL(/area=maremma/); expect(await total(page, new URL(page.url()).search)).toBe(n);
  await page.goBack(); await page.goto("/en/"); await page.locator(".it-map .quiet").nth(2).click({ force: true }); await expect(page.getByText("No homes here yet.")).toBeVisible();
});
test("Italy: the finder counts exactly what the search page shows", async ({ page }) => {
  await page.goto("/en/"); const pick = (name: string) => page.locator("main fieldset label", { hasText: new RegExp(`^${name}$`) }).click(), all = page.getByRole("link", { name: /^(See|Show) / });
  for (const [life, kind] of [["In open countryside", "Farmhouse \\(casale\\)"], ["In the city", "Apartment"], ["Anywhere", "Villa"], ["In a hill town or village", "Any kind"]]) {
    await pick(life); await pick(kind); const href = (await all.evaluateAll((l) => l.map((a) => a.getAttribute("href")!))).find((h) => h.includes("/properties/?")); const shown = Number((await page.locator("main [role=status], main [aria-live=polite]").filter({ hasText: /\d+ homes?/ }).last().innerText()).match(/\d+/)![0]);
    expect(href, `${life}, ${kind}`).toBeTruthy(); expect(await total(page, href!.split("properties/")[1]), href!).toBe(shown);
  }
});
test("Italy: two areas side by side", async ({ page }) => {
  await page.goto("/en/"); await page.getByLabel("Second area").selectOption({ label: "Lucca" }); await expect(page.getByRole("link", { name: "More about Lucca" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What kind of house?" })).toHaveCount(0);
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
  ["seller", "/en/sell/", async (p: Page) => { await type(p, "location", "Test street, Lucca"); await p.locator("main select[name=property_type]").selectOption("farmhouse"); await type(p, "phone", "+39 000 000 0000"); }],
  ["contact", "/en/contact-us/", async (p: Page) => type(p, "message", "Hello")],
  ["requirements", "/en/", async (p: Page) => { await p.locator("main form select[name=budget]").selectOption({ index: 2 }); }],
] as const) test(`Italy: the ${what} form arrives`, async ({ page }) => { const email = `it-${what}-${uid()}@example.test`; await page.goto(url); await type(page, "email", email); await more(page); await type(page, "name", "TEST Person"); await page.locator("main form:has([name=email]) button[type=submit]").first().click(); await expect(page.getByText(email).first()).toBeVisible(); await expect.poll(async () => (await mailTo(email)).length).toBe(1); });
test("Italy: search filters, map and photographs", async ({ page }) => {
  await page.goto("/en/properties/?type=farmhouse"); expect(await page.locator("main article").count()).toBe(await total(page, "?type=farmhouse")); await page.goto("/en/properties/?view=map"); await expect(page.locator(".maplibregl-marker").first()).toBeVisible({ timeout: 15_000 });
  await page.goto(HOME); const open = page.locator("button[aria-label^='Open photograph 1 ']:visible"); await open.click(); await expect(page.getByRole("dialog")).toBeVisible(); await page.keyboard.press("ArrowRight"); await expect(page.getByRole("dialog")).toContainText("2"); await page.keyboard.press("Escape"); await expect(open).toBeFocused();
});
test("Italy: the menu works on a phone", async ({ page, isMobile }) => { test.skip(!isMobile); await page.goto("/en/"); await page.getByRole("button", { name: "Menu" }).click();
  const menu = page.getByRole("dialog"), areas = menu.getByRole("button", { name: "Areas" }), tuscany = menu.getByRole("link", { name: "Tuscany" }); await expect(tuscany).toHaveCount(0); await expect(menu.getByRole("link", { name: /WhatsApp/ })).toHaveAttribute("href", "https://wa.me/37128272328"); await expect(menu.getByRole("link", { name: "info@buypropertyinitaly.eu" })).toBeVisible();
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

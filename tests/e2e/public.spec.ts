import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { GATEWAY, mailTo, noOverflow, ownAddress, uid, watchErrors } from "./helpers";
test.beforeEach(async ({ page }) => { await page.route("**/api/enquiries/", (r) => r.continue({ headers: { ...r.request().headers(), ...address } })); }); const address = ownAddress();
const PAGES = ["/en/", "/en/properties/", "/en/properties/?view=map", "/en/areas/", "/en/barcelona/", "/en/madrid/", "/en/madrid/salamanca/", "/en/mallorca/", "/en/mallorca/palma/", "/en/how-it-works/", "/en/blog/", "/en/sell/", "/en/about-us/", "/en/contact-us/", "/en/photo-credits/"];
for (const url of PAGES) test(`${url} loads cleanly`, async ({ page }) => {
  const errors = watchErrors(page), r = await page.goto(url); expect(r!.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1); await noOverflow(page); expect(await page.title()).not.toMatch(/undefined|null/); expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toContain(url.split("?")[0]);
  await page.waitForTimeout(300); expect(errors).toEqual([]);
  expect(await page.content()).not.toMatch(/service_role|agency_id|exact_address|Sample data/);
});
test("every link in the header and footer leads somewhere", async ({ page, request }) => {
  await page.goto("/en/"); const urls = new Set(await page.locator("header a[href^='/'], footer a[href^='/'], main a[href^='/']").evaluateAll((l) => l.map((a) => a.getAttribute("href")!.split("#")[0])));
  expect(urls.size).toBeGreaterThan(10); await Promise.all([...urls].filter(Boolean).map(async (u) => expect((await request.get(u)).status(), u).toBe(200)));
});
test("searching from the homepage", async ({ page }) => {
  await page.goto("/en/"); const form = page.locator("form").filter({ has: page.getByRole("button", { name: /search|show|see/i }) }).first(); await form.getByRole("button", { name: /search|show|see/i }).last().click(); await expect(page).toHaveURL(/\/en\/properties\//);
});
test("choosing a place on the homepage sets the photograph, the details and the search", async ({ page }) => {
  await page.goto("/en/"); const places = page.getByRole("group", { name: "Places" }), pick = (n: string) => places.getByRole("button", { name: n }), card = page.locator("#place"), where = page.getByRole("search").getByLabel("Where");
  await expect(pick("Barcelona")).toHaveAttribute("aria-pressed", "true"); await expect(where).toHaveValue("all-barcelona");
  await pick("Madrid").click(); await expect(pick("Barcelona")).toHaveAttribute("aria-pressed", "false"); await expect(card.getByRole("heading")).toHaveText("Madrid"); await expect(card.getByRole("link", { name: "Explore Madrid" })).toBeVisible(); await expect(where).toHaveValue("all-madrid");
  // The other way round: the sentence moves the map.
  await where.selectOption("soller"); await expect(pick("Mallorca")).toHaveAttribute("aria-pressed", "true"); await expect(where).toHaveValue("soller"); await where.selectOption(""); await expect(card.getByRole("heading")).toHaveText("Spain");
  await where.selectOption("all-barcelona"); await page.getByRole("search").getByRole("button").click();
  await expect(page).toHaveURL(/region=barcelona/); await expect(page.getByRole("heading", { level: 1 })).toHaveText("Homes for sale in Barcelona");
});
test("the search sentence promises the number the search page shows", async ({ page }) => {
  for (const [url, area, type, max, query] of [["/en/", "all-mallorca", "villa", "2000000", "region=mallorca&type=villa&maxPrice=2000000"], ["/en/", "", "apartment", "", "type=apartment"], ["/en/", "eixample", "", "", "area=eixample"], ["/en/madrid/", "", "", "1000000", "region=madrid&maxPrice=1000000"], ["/en/", "", "land", "250000", "type=land&maxPrice=250000"]]) {
    await page.goto(url); const f = page.getByRole("search"); await f.locator("[name=area]").selectOption(area); await f.locator("[name=type]").selectOption(type); await f.locator("[name=maxPrice]").selectOption(max);
    const total = (await (await page.request.get(`/api/properties/count/?${query}`)).json()).total; await expect(f.getByRole("button"), query).toHaveText(total === 1 ? "Show 1 home" : `Show ${total} homes`);
  }
});
test("the home finder counts exactly what the search page shows", async ({ page }) => {
  await page.goto("/en/"); const status = page.locator("main [role=status]").first(), slider = page.getByLabel("Up to what price?"); const pick = (name: string) => page.locator("main label", { hasText: new RegExp(`^${name}$`) }).click();
  for (const [place, life, step] of [["Barcelona", "In the city", 4], ["Mallorca", "By the sea", 6], ["Madrid", "Any", 5], ["Anywhere", "New developments", 9]] as const) {
    await pick(place); await pick(life); await slider.fill(String(step)); const n = Number((await status.innerText()).match(/\d+/)?.[0] ?? 0); if (!n) continue;
    const href = await page.getByRole("link", { name: /^See (this home|all \d+ homes)$/ }).getAttribute("href"); const r = await page.request.get(`/api/properties/count/${href!.split("properties/")[1]}`); expect((await r.json()).total, href!).toBe(n);
  }
  await pick("Madrid"); await pick("By the sea"); await expect(status).toHaveText("No homes match yet"); await page.getByRole("button", { name: "Start again" }).click(); await expect(status).toContainText("homes for sale");
});
test("the comparison opens one place at a time", async ({ page, isMobile }) => {
  await page.goto("/en/"); await page.getByRole("button", { name: "Show Mallorca" }).click(); await expect(page.locator("#areas-mallorca").getByRole("link", { name: "Sóller" })).toBeVisible(); await expect(page.locator("#areas-barcelona")).toHaveCount(0);
  await expect(page.getByRole("table").getByRole("columnheader", { name: "Barcelona" })).toBeVisible({ visible: !isMobile }); await expect(page.getByRole("cell", { name: "Palma de Mallorca (PMI)" })).toBeVisible();
});
test("filters live in the address and survive a reload", async ({ page }) => {
  await page.goto("/en/properties/?type=villa&minPrice=1000000"); const n = await page.locator("main article, main li a[href*='/en/properties/']").count(); expect(n).toBeGreaterThan(0);
  await expect(page.getByRole("link", { name: /Villa/ }).or(page.getByRole("button", { name: /Villa/ })).first()).toBeAttached(); await page.reload(); await expect(page).toHaveURL(/type=villa/);
});
test("a search without results offers a way on", async ({ page }) => { await page.goto("/en/properties/?minPrice=90000000"); await expect(page.locator("main")).toContainText(/no homes|nothing|0 /i); expect(await page.locator("main a[href*='/en/properties/']").count()).toBeGreaterThan(0); });
test("the map shows its homes", async ({ page }) => { await page.goto("/en/properties/?view=map"); await expect(page.locator(".maplibregl-canvas")).toBeVisible(); await expect(page.locator(".maplibregl-marker").first()).toBeVisible({ timeout: 15_000 }); });
test("photographs open, move by keyboard and give focus back", async ({ page }) => {
  await page.goto("/en/properties/test-villa-with-garden-and-pool/"); const open = page.locator("button[aria-label^='Open photograph 1 ']:visible"); await open.click(); const d = page.getByRole("dialog"); await expect(d).toBeVisible();
  await page.keyboard.press("ArrowRight"); await expect(d).toContainText("2"); await page.keyboard.press("Escape"); await expect(d).toBeHidden(); await expect(open).toBeFocused();
});
test("an enquiry is checked, saved once and answered by email", async ({ page, isMobile }) => {
  const email = `buyer-${uid()}@example.test`; await page.goto("/en/properties/test-villa-with-garden-and-pool/?utm_source=instagram&utm_campaign=e2e");
  if (isMobile) { await page.locator("a[href='#enquire']:visible").last().click(); }
  const form = page.locator("form:visible").filter({ has: page.getByLabel("Name") }).first(), send = form.locator("button[type=submit]");
  await form.getByLabel("Name").fill(""); await send.click(); await expect(form.getByText("Enter your name")).toBeVisible(); await expect(form.getByLabel("Name")).toBeFocused();
  await form.getByLabel("Name").fill("TEST Buyer"); await form.locator("input[name=email]").fill(email); await form.getByLabel(/message/i).fill("Is it still available?"); await send.dblclick();
  await expect(page.getByText(email).first()).toBeVisible();
  await expect.poll(async () => (await mailTo(email)).length).toBe(1); const m = (await mailTo(email))[0]; expect(m.html).toContain("ES-0001"); expect(m.html).not.toContain("Sample data");
  await expect.poll(async () => (await mailTo("owner@example.test")).filter((x) => x.html?.includes(email)).length).toBe(1);
});
const type = (page: Page, name: string, v: string) => page.locator(`main form [name=${name}]`).first().fill(v);
for (const [what, url, more] of [
  ["seller", "/en/sell/", async (p: Page) => { await type(p, "location", "Test street, Palma"); await p.locator("main select[name=property_type]").selectOption("villa"); await type(p, "phone", "+34 600 000 000"); }],
  ["contact", "/en/contact-us/", async (p: Page) => type(p, "message", "Hello")],
  ["requirements", "/en/", async (p: Page) => { await p.locator("main select[name=budget]").selectOption({ index: 2 }); }],
] as const) test(`the ${what} form arrives`, async ({ page }) => { const email = `${what}-${uid()}@example.test`; await page.goto(url); await type(page, "email", email); await more(page); await type(page, "name", "TEST Person"); await page.locator("main form:has([name=email]) button[type=submit]").first().click(); await expect(page.getByText(email).first()).toBeVisible(); await expect.poll(async () => (await mailTo(email)).length).toBe(1); });
test("a failed connection keeps what was typed", async ({ page }) => {
  await page.goto("/en/contact-us/"); await page.unroute("**/api/enquiries/"); await page.route("**/api/enquiries/", (r) => r.abort()); const f = page.locator("main form").first(); await f.getByLabel("Name").fill("TEST Kept"); await f.locator("input[name=email]").fill("kept@example.test"); await f.getByLabel(/message/i).fill("Still here"); await f.locator("button[type=submit]").click();
  await expect(f.getByRole("alert")).toBeVisible(); await expect(f.getByLabel(/message/i)).toHaveValue("Still here");
});
test("a sold home stays online without a form", async ({ page }) => { await page.goto("/en/properties/test-sold-apartment-on-the-bay/"); await expect(page.locator("main")).toContainText(/sold/i); await expect(page.locator("main form input[name=email]")).toHaveCount(0); });
test("cookie choices: nothing optional loads before consent", async ({ page }) => { const seen: string[] = []; page.on("request", (r) => { const h = new URL(r.url()).host; if (!/^(localhost:3000|127\.0\.0\.1:54321)$/.test(h) && !r.url().startsWith("data:") && !r.url().startsWith("blob:")) seen.push(r.url()); }); await page.goto("/en/"); await page.waitForTimeout(500); expect(seen).toEqual([]); });
test("the menu works on a phone", async ({ page, isMobile }) => { test.skip(!isMobile); await page.goto("/en/"); await page.getByRole("button", { name: /menu/i }).click(); await page.getByRole("dialog").getByRole("link", { name: /areas/i }).first().click(); await expect(page).toHaveURL(/\/en\/areas\//); });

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

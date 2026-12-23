import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import ExcelJS from "exceljs";
import sharp from "sharp";
import { ask, noOverflow, uid, watchErrors } from "./helpers";
test.use({ storageState: ".auth/editor-italy.json" });
const field = (p: Page, label: string) => p.getByLabel(label, { exact: true });
const said = (p: Page, text: string | RegExp) => expect(p.locator("[aria-live=polite]").getByText(text).first()).toBeVisible();
const text = async (p: Page, u: string) => (await (await ask(p.request, u)).text());
for (const u of ["", "properties/", "properties/import/", "places/", "guides/", "guides/new/", "content/", "content/home/", "content/questions/", "content/lifestyles/", "media/", "redirects/"]) test(`/admin/${u} for Italy is sound and shows nothing Spanish`, async ({ page }) => {
  const errors = watchErrors(page), r = await page.goto(`/admin/${u}`); expect(r!.status()).toBe(200); await expect(page.locator("h1")).toHaveCount(1); await page.waitForTimeout(400); await noOverflow(page); expect(errors).toEqual([]);
  expect(await page.locator("body").innerText()).not.toMatch(/ES-\d{4}|Mallorca|Barcelona|Madrid/);
  const a = await new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze(); expect(a.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.html.slice(0, 170)).join(" | ")}`)).toEqual([]);
});
test("a region goes on the map, gets areas, and comes off again", async ({ page }) => {
  await page.goto("/admin/places/"); const sw = page.getByRole("switch", { name: "Homes available in Umbria" }); await expect(sw).toHaveAttribute("aria-checked", "false"); await sw.click(); await said(page, "Umbria is on the map"); await expect(sw).toHaveAttribute("aria-checked", "true");
  await expect.poll(async () => (await ask(page.request, "/en/umbria/")).status()).toBe(200); await expect.poll(() => text(page, "/en/")).toContain("Umbria, no homes listed yet");
  const card = page.locator("section", { has: page.getByRole("switch", { name: "Homes available in Umbria" }) }).last(); await card.getByRole("button", { name: "Create one area per province" }).click(); await said(page, "2 areas added"); await expect(card.getByRole("link", { name: "Perugia" })).toBeVisible(); await expect(card.getByRole("link", { name: "Terni" })).toBeVisible();
  for (const name of ["Perugia", "Terni"]) { await page.goto("/admin/places/"); await page.getByRole("link", { name }).click(); await page.getByRole("button", { name: "Delete area" }).click(); await page.getByRole("dialog").getByRole("button", { name: "Delete area" }).click(); await expect(page).toHaveURL(/places\/$/); }
  await page.getByRole("switch", { name: "Homes available in Umbria" }).click(); await said(page, "Umbria is off the map");
  // A page read at the moment of the change may be the old one; the admin refreshes a second time after 2.5 seconds (shared.ts).
  await expect.poll(async () => (await ask(page.request, "/en/umbria/")).status()).toBe(404);
});
test("an area is drawn from its towns", async ({ page }) => {
  const name = `TEST Area ${uid()}`; await page.goto("/admin/places/"); await page.getByRole("link", { name: "Add an area" }).first().click(); await field(page, "Name").fill(name); await expect(field(page, "Region")).not.toHaveValue("");
  await page.getByText("Province of Prato").click(); await page.getByRole("button", { name: "Choose the whole province" }).click(); await expect(page.getByText("7 towns chosen")).toBeVisible(); await page.getByLabel("Find a town").fill("Pistoia"); await page.getByRole("checkbox", { name: "Pistoia", exact: true }).check(); await expect(page.getByText("8 towns chosen")).toBeVisible();
  await page.getByLabel("Find a town").fill("Greve"); await expect(page.getByRole("checkbox", { name: /Greve in Chianti, in Chianti/ })).toBeDisabled();
  await page.getByRole("button", { name: "Save draft" }).click(); await expect(page).toHaveURL(/area\/[0-9a-f-]{36}/); await page.reload(); await expect(page.getByText("8 towns chosen")).toBeVisible(); expect(Number(await field(page, "Latitude of the centre").inputValue())).toBeCloseTo(43.95, 0);
  await page.getByRole("button", { name: "Delete area" }).click(); await page.getByRole("dialog").getByRole("button", { name: "Delete area" }).click(); await expect(page).toHaveURL(/places\/$/);
});
test("an Italian home is entered with its own details and published", async ({ page }) => {
  test.setTimeout(90_000); const title = `TEST Podere ${uid()}`; await page.goto("/admin/properties/"); await page.getByRole("button", { name: "Add property" }).click(); await expect(page).toHaveURL(/properties\/[0-9a-f-]{36}/);
  await field(page, "Title").fill(title); const kinds = await field(page, "Property type").locator("option").allInnerTexts(); expect(kinds).toContain("Farmhouse (casale)"); expect(kinds.join()).not.toMatch(/Country house/);
  await field(page, "Property type").selectOption("farmhouse"); await field(page, "Region").selectOption({ label: "Tuscany" }); await field(page, "Area").selectOption({ label: "Lucca" }); await page.getByRole("button", { name: /Use the centre of Lucca/ }).click();
  await field(page, "Public price (EUR)").fill("780.000"); await field(page, "Condominium fees (EUR per year)").fill("600"); await field(page, "Bedrooms").fill("4"); await field(page, "Energy class (APE)").selectOption("A4"); await field(page, "Energy index (kWh/m² a year)").fill("42,5"); await field(page, "Condition").selectOption("part-restored");
  await field(page, "Olive grove (m²)").fill("12000"); await field(page, "Olive trees").fill("240"); await page.getByRole("button", { name: "Add outbuilding" }).click(); await page.getByLabel("Name, outbuilding 1").fill("Hay barn"); await page.getByLabel("Size in square metres, outbuilding 1").fill("80"); await page.getByLabel("State, outbuilding 1").selectOption("to-restore");
  await page.getByText("Private well", { exact: true }).click(); await page.getByText("Heat pump", { exact: true }).click(); await field(page, "Access road").selectOption({ index: 2 }); await field(page, "Unpaved part of the road (m)").fill("450");
  await page.getByRole("textbox", { name: "Description", exact: true }).click(); await page.keyboard.type("A farmhouse for testing."); await page.getByText("Loggia", { exact: true }).last().click(); await expect(page.getByText("Gated community", { exact: true })).toHaveCount(0);
  const agency = await field(page, "Agency").locator("option").count(); expect(agency).toBeGreaterThan(1); await field(page, "Agency").selectOption({ index: 1 }); await page.getByText(/has given written permission/).click();
  await page.getByLabel("Add photographs").setInputFiles([{ name: "a.jpg", mimeType: "image/jpeg", buffer: await sharp({ create: { width: 1600, height: 1200, channels: 3, background: "#357" } }).jpeg().toBuffer() }]); await expect(page.getByRole("list", { name: "Photographs" }).getByRole("listitem")).toHaveCount(1, { timeout: 20_000 }); await field(page, "Description of photograph 1").fill("Front of the test house"); await page.keyboard.press("Tab");
  await expect(page.getByRole("status").getByText("Saved", { exact: true })).toBeVisible(); await page.reload(); await expect(page.getByLabel("Name, outbuilding 1")).toHaveValue("Hay barn"); await expect(field(page, "Energy index (kWh/m² a year)")).toHaveValue("42.5"); await expect(field(page, "Energy class (APE)")).toHaveValue("A4");
  await page.getByRole("button", { name: "Publish" }).click(); await said(page, "Published"); await page.getByRole("button", { name: /^More actions/ }).first().click(); const href = await page.getByRole("menuitem", { name: "View on the website" }).getAttribute("href"); expect(href).toContain("site=italy"); await page.keyboard.press("Escape");
  const html = await text(page, new URL(href!, "http://x").searchParams.get("to")!); for (const t of [title, "€780,000", "1.2 ha", "Hay barn", "Private well", "Heat pump", "450 m", "A4", "Loggia"]) expect(html, t).toContain(t);
  await page.getByRole("button", { name: /^More actions/ }).first().click(); await page.getByRole("menuitem", { name: "Delete", exact: true }).click(); await page.getByRole("dialog").getByRole("button", { name: "Delete" }).click(); await said(page, /recycle bin/);
});
test("the Italian homepage is edited as a draft and previewed as Italy", async ({ page, context }) => {
  const words = `Find it ${uid()}`; await page.goto("/admin/content/home/"); const h = page.getByLabel("Headline").first(), before = await h.inputValue(); await h.fill(words); await expect(page.getByText("Draft saved, not live yet")).toBeVisible(); expect(await text(page, "/en/")).not.toContain(words);
  const [tab] = await Promise.all([context.waitForEvent("page"), page.getByRole("link", { name: "Preview" }).click()]); await expect(tab.locator("html")).toHaveAttribute("data-site", "italy"); await expect(tab.getByRole("heading", { level: 1 })).toHaveText(words); await tab.close();
  await page.getByRole("button", { name: "Publish" }).click(); await expect(page.getByText("Everything is live")).toBeVisible(); expect(await text(page, "/en/")).toContain(words); expect(await (await page.request.get("/en/", { headers: { cookie: "" } })).text()).not.toContain(words);
  await h.fill(before); await expect(page.getByText("Draft saved, not live yet")).toBeVisible(); await page.getByRole("button", { name: "Publish" }).click(); await expect(page.getByText("Everything is live")).toBeVisible();
});
test("an Italian spreadsheet is understood", async ({ page }) => {
  const file = "Titolo,Tipologia,Zona,Prezzo,Classe energetica,Oliveto,Acqua,Descrizione\nTEST Casale import,casale,Chianti,650.000,A2,5000,Private well,Una casa\nTEST Wrong,castello,Chianti,abc,B,,,x\n"; await page.goto("/admin/properties/import/"); await page.getByLabel("Spreadsheet").setInputFiles({ name: "homes.csv", mimeType: "text/csv", buffer: Buffer.from(file) });
  await expect(page.getByLabel(/^Olive grove m2/)).toHaveValue("Oliveto"); await page.getByRole("button", { name: "Check the rows" }).click(); await expect(page.getByText("1 ready, 0 possible duplicates, 1 with errors.")).toBeVisible();
  const heads = async (site: string) => { const w = new ExcelJS.Workbook(); await w.xlsx.load((await (await page.request.get(`/admin/api/import/?site=${site}`)).body()) as never); return w.worksheets.flatMap((x) => x.getSheetValues()).join(); };
  expect(await heads("italy")).toMatch(/Olive grove m2.*Farmhouse \(casale\)/); expect(await heads("spain")).not.toMatch(/Olive grove|casale/);
});
test("Spanish records can't be opened from Italy", async ({ page, browser }) => {
  const c = await browser.newContext({ baseURL: "http://localhost:3000", storageState: ".auth/editor.json" }), q = await c.newPage(); await q.goto("/admin/properties/?q=ES-0005"); const href = await q.getByRole("link", { name: /Seafront/ }).first().getAttribute("href"); await c.close(); expect((await page.goto(href!))!.status()).toBe(404);
  await page.goto("/admin/properties/?q=ES-0005"); await expect(page.getByText(/ES-0005/)).toHaveCount(0);
});
test.describe("the owner", () => {
  test.use({ storageState: ".auth/owner.json" });
  test("sees where each enquiry came from and both websites' places", async ({ page }) => {
    await page.goto("/admin/enquiries/"); await expect(page.locator("main")).toContainText("Italy"); await page.goto("/admin/places/"); await expect(page.getByRole("heading", { name: "Italy" })).toBeVisible(); await expect(page.getByRole("switch", { name: "Homes available in Tuscany" })).toHaveAttribute("aria-checked", "true");
  });
});

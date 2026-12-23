import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import ExcelJS from "exceljs";
import sharp from "sharp";
import { mailTo, noOverflow, ownAddress, uid, watchErrors } from "./helpers";

const field = (p: Page, label: string | RegExp) => p.getByLabel(label, typeof label === "string" ? { exact: true } : {});
const said = (p: Page, text: string | RegExp) => expect(p.locator("[aria-live=polite]").getByText(text).first()).toBeVisible();
const dialog = (p: Page) => p.getByRole("dialog");
const choose = async (p: Page, label: string) => { await p.getByRole("button", { name: /^More actions/ }).first().click(); await p.getByRole("menuitem", { name: label, exact: true }).click(); };
/** A photograph carrying the location where it was taken, like one from a phone. */
const photo = (color: string) => sharp({ create: { width: 1600, height: 1200, channels: 3, background: color } }).withExif({ IFD0: { Copyright: "SECRET-OWNER" }, IFD3: { GPSLatitudeRef: "N", GPSLatitude: "39/1 34/1 0/1" } }).jpeg().toBuffer();
const enquire = async (p: Page, o: object = {}) => { const name = `TEST ${uid()}`, email = `${name.slice(5)}@example.test`; const r = await p.request.post("/api/enquiries/", { headers: { ...ownAddress(), origin: "http://localhost:3000" }, data: { type: "contact", fields: { name, email, message: "Please call me", ...o }, idempotency_key: crypto.randomUUID() } }); expect(r.status()).toBeLessThan(300); return { name, email }; };
const openEnquiry = async (p: Page, name: string) => { await p.goto(`/admin/enquiries/?q=${encodeURIComponent(name)}`); await p.getByRole("link", { name }).first().click(); await expect(p.getByRole("heading", { name, level: 1 })).toBeVisible(); };

const PAGES = ["", "properties/", "properties/?view=cards", "properties/?bin=1", "properties/import/", "enquiries/", "enquiries/?view=board", "contacts/", "agencies/", "deals/", "deals/new/", "places/", "places/area/new/", "guides/", "guides/new/", "content/", "content/home/", "content/privacy/", "content/questions/", "content/lifestyles/", "media/", "analytics/", "redirects/", "users/", "settings/"];
for (const u of PAGES) test(`/admin/${u} is sound and accessible`, async ({ page }) => {
  const errors = watchErrors(page); const r = await page.goto(`/admin/${u}`); expect(r!.status()).toBe(200); expect(r!.headers()["x-robots-tag"]).toContain("noindex"); await expect(page.locator("h1")).toHaveCount(1); await page.waitForTimeout(400); await noOverflow(page); expect(errors).toEqual([]);
  const a = await new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze(); expect(a.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.html.slice(0, 170)).join(" | ")}`)).toEqual([]);
});

test("a home goes from empty draft to published, sold, deleted and restored", async ({ page, request }) => {
  test.setTimeout(90_000); const title = `TEST House ${uid()}`;
  await page.goto("/admin/properties/"); await page.getByRole("button", { name: "Add property" }).click(); await dialog(page).getByRole("button", { name: "Spain" }).click(); await expect(page).toHaveURL(/properties\/[0-9a-f-]{36}/); const url = page.url();
  await expect(page.getByText("Still needed before publishing")).toBeVisible(); await page.getByRole("button", { name: "Publish" }).click(); await expect(page.getByRole("alert").getByText(/before this home can be public/i)).toBeVisible();
  await field(page, "Title").fill(title); await field(page, "Property type").selectOption("villa"); await field(page, "Region").selectOption({ label: "Mallorca" }); await field(page, "Area").selectOption({ label: "Palma" }); await page.getByRole("button", { name: /Use the centre of Palma/ }).click();
  await field(page, "Public price (EUR)").fill("1.250.000"); await field(page, "Bedrooms").fill("3"); await field(page, "Exact address").fill("Secret street 7"); await field(page, "Energy rating").selectOption("B");
  await page.getByRole("textbox", { name: "Description", exact: true }).click(); await page.keyboard.type("A bright house for testing."); await page.getByText("Terrace", { exact: true }).last().click();
  await field(page, "Agency").selectOption({ index: 1 }); await page.getByText(/has given written permission/).click();
  await page.getByLabel("Add photographs").setInputFiles([{ name: "a.jpg", mimeType: "image/jpeg", buffer: await photo("#357") }, { name: "b.jpg", mimeType: "image/jpeg", buffer: await photo("#a63") }]);
  const shots = page.getByRole("list", { name: "Photographs" }).getByRole("listitem"); await expect(shots).toHaveCount(2, { timeout: 20_000 });
  await field(page, "Description of photograph 1").fill("Front of the test house"); await page.getByRole("button", { name: "Make photograph 2 the cover" }).click(); await said(page, "Cover photograph changed"); await page.getByRole("button", { name: "Move photograph 2 earlier" }).click(); await expect(shots.first()).toContainText("Cover");
  await expect(page.getByRole("status").getByText("Saved", { exact: true })).toBeVisible(); await page.reload(); await expect(field(page, "Title")).toHaveValue(title); await expect(field(page, "Public price (EUR)")).toHaveValue("1250000"); await expect(shots.first()).toContainText("Cover"); await expect(page.getByText("Still needed before publishing")).toBeHidden();
  const src = await shots.first().locator("img").getAttribute("src"), stored = await (await request.get(decodeURIComponent(new URL(src!, "http://x").searchParams.get("url")!))).body(), meta = await sharp(stored).metadata(); expect(meta.format).toBe("webp"); expect(meta.exif).toBeUndefined(); expect(stored.includes("SECRET-OWNER")).toBe(false);
  await page.getByRole("button", { name: "Publish" }).click(); await said(page, "Published");
  await page.getByRole("button", { name: /^More actions/ }).click(); const href = await page.getByRole("menuitem", { name: "View on the website" }).getAttribute("href"); await page.keyboard.press("Escape");
  const anon = async () => (await request.get(href!, { headers: { cookie: "" } })); const html = await (await anon()).text(); expect(html).toContain(title); expect(html).toContain("€1,250,000"); expect(html).not.toContain("Secret street"); expect(await (await request.get("/en/properties/?sort=newest")).text()).toContain(title);
  await field(page, "Public price (EUR)").fill("1190000"); await expect(page.getByText("Changes not live yet")).toBeVisible(); expect(await (await anon()).text()).not.toContain("€1,190,000"); await page.getByRole("button", { name: "Update property" }).click(); await said(page, "Property updated"); expect(await (await anon()).text()).toContain("€1,190,000");
  await choose(page, "Mark as sold"); await dialog(page).getByRole("button", { name: "Mark as sold" }).click(); await said(page, "Marked as sold"); expect(await (await request.get("/en/properties/?sort=newest")).text()).not.toContain(title); expect(await (await anon()).text()).toMatch(/sold/i);
  await choose(page, "Delete"); await dialog(page).getByRole("button", { name: "Delete" }).click(); await said(page, /recycle bin/); expect((await anon()).status()).toBeGreaterThanOrEqual(404);
  await page.goto("/admin/properties/?bin=1"); await page.getByRole("row", { name: new RegExp(title) }).getByRole("button", { name: "Restore" }).click(); await said(page, "Restored as a draft"); await page.goto(url); await expect(page.getByText("Draft", { exact: true }).first()).toBeVisible();
});

test("a duplicate is a draft with its own reference", async ({ page }) => { await page.goto("/admin/properties/?q=ES-0004"); await choose(page, "Duplicate"); await expect(page).toHaveURL(/properties\/[0-9a-f-]{36}/); await expect(page.locator("h1").locator("..")).toContainText("Draft"); await expect(page.locator("h1").locator("..")).not.toContainText("ES-0004"); });

test("a wrong file is refused with a reason", async ({ page }) => { await page.goto("/admin/properties/?q=ES-0004"); await page.getByRole("link", { name: /Finca/ }).first().click(); await page.getByLabel("Add photographs").setInputFiles({ name: "notes.jpg", mimeType: "image/jpeg", buffer: Buffer.from("this is not a picture") }); await expect(page.getByRole("list", { name: "Uploads" }).getByRole("alert")).toBeVisible(); await expect(page.getByRole("button", { name: "Retry notes.jpg" })).toBeVisible(); });

test("an agency spreadsheet becomes drafts, with duplicates and errors shown", async ({ page }) => {
  const a = uid(); await page.goto("/admin/properties/import/"); await page.getByLabel("Website").last().selectOption("spain");
  const csv = `Name;Tipo;Town;Precio;Beds;Ref\nTEST Import ${a};villa;Palma;1.500.000;4;R-${a}\nTEST Second ${a};Finca;Sóller;900000;2;S-${a}\n;villa;Palma;1;1;X-${a}\nTEST Bad ${a};villa;Palma;cheap;1;Y-${a}\n`;
  await page.getByLabel("Spreadsheet", { exact: true }).setInputFiles({ name: "homes.csv", mimeType: "text/csv", buffer: Buffer.from(csv) }); await expect(page.getByText("4 rows found")).toBeVisible(); await expect(page.getByLabel("Title (required)")).toHaveValue("Name");
  await page.getByRole("button", { name: "Check the rows" }).click(); await expect(page.getByRole("status").filter({ hasText: "2 ready" })).toContainText("2 with errors"); await page.getByRole("button", { name: "Import 2 drafts" }).click(); await expect(page.getByText("Import finished")).toBeVisible();
  await page.goto(`/admin/properties/?q=${a}`); await expect(page.getByText("€1,500,000")).toBeVisible(); await expect(page.getByRole("row").filter({ hasText: "Draft" })).toHaveCount(2);
  await page.goto("/admin/properties/import/"); await page.getByLabel("Website").last().selectOption("spain"); await page.getByLabel("Spreadsheet", { exact: true }).setInputFiles({ name: "homes.csv", mimeType: "text/csv", buffer: Buffer.from(csv) }); await page.getByRole("button", { name: "Check the rows" }).click(); await expect(page.getByRole("status").filter({ hasText: "2 possible duplicates" })).toBeVisible();
  const t = await page.request.get("/admin/api/import/"); expect(t.status()).toBe(200); expect((await t.body()).length).toBeGreaterThan(200);
});

test("an Excel file is read too", async ({ page }) => {
  const book = new ExcelJS.Workbook(), sheet = book.addWorksheet("Homes"); sheet.addRow(["Title", "Type", "Town", "Price"]); sheet.addRow([`TEST Excel ${uid()}`, "villa", "Palma", 750000]);
  await page.goto("/admin/properties/import/"); await page.getByLabel("Website").last().selectOption("spain"); await page.getByLabel("Spreadsheet", { exact: true }).setInputFiles({ name: "homes.xlsx", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", buffer: Buffer.from(await book.xlsx.writeBuffer()) });
  await page.getByRole("button", { name: "Check the rows" }).click(); await expect(page.getByRole("status").filter({ hasText: "1 ready" })).toBeVisible();
});

test("an enquiry is followed from first message to deal", async ({ page }) => {
  test.setTimeout(70_000); const { name, email } = await enquire(page); await openEnquiry(page, name); await expect(page.getByText("Please call me")).toBeVisible();
  await field(page, "Add a note").fill("Called back"); await page.getByRole("button", { name: "Add note" }).click(); await expect(page.locator("ol").getByText("Called back")).toBeVisible();
  await page.getByRole("button", { name: "Add", exact: true }).click(); await field(page, "Date").fill(new Date().toISOString().slice(0, 10)); await field(page, "What to do").fill(`Send homes to ${name}`); await dialog(page).getByRole("button", { name: "Add reminder" }).click(); await expect(dialog(page)).toBeHidden(); await expect(page.getByText(`Send homes to ${name}`).first()).toBeVisible();
  await page.getByRole("button", { name: "Record" }).click(); await field(page, "Agency").selectOption({ index: 1 }); await dialog(page).getByRole("button", { name: "Record introduction" }).click(); await expect(page.getByText(/Introduced to/)).toBeVisible(); await expect(field(page, "Stage")).toHaveValue("sent_to_agency");
  await field(page, "Stage").selectOption("viewing"); await expect(page.getByText(/Moved from .* to Viewing/)).toBeVisible();
  await page.goto("/admin/"); await expect(page.getByText(`Send homes to ${name}`)).toBeVisible(); await openEnquiry(page, name);
  await page.getByRole("link", { name: "Start a deal" }).click(); await field(page, "Name of the deal").fill(`Deal ${name}`); await field(page, "Sale price").fill("1.000.000"); await field(page, "Your share (%)").fill("2,5"); await expect(page.getByText("€25,000")).toBeVisible(); await page.getByRole("button", { name: "Add deal" }).click(); await expect(page).toHaveURL(/deals\/[0-9a-f-]{36}/); await page.reload(); await expect(page.getByText("€25,000").first()).toBeVisible(); await expect(field(page, "Client")).not.toHaveValue("");
  const csv = await (await page.request.get("/admin/api/export/")).text(); expect(csv).toContain(email);
});
test("the board moves a card by menu", async ({ page }) => { const { name } = await enquire(page); await page.goto("/admin/enquiries/?view=board"); await page.getByLabel(`Stage of ${name}`).selectOption("contacted"); await expect(page.getByRole("region", { name: "Contacted" }).getByText(name)).toBeVisible(); await said(page, "Moved to Contacted"); await page.reload(); await expect(page.getByRole("region", { name: "Contacted" }).getByText(name)).toBeVisible(); });
test("erasing a contact removes the person everywhere", async ({ page }) => { const { name } = await enquire(page); await openEnquiry(page, name); await page.getByRole("link", { name: "Open contact profile" }).click(); await page.getByRole("button", { name: /erase/i }).click(); await dialog(page).getByRole("button", { name: /erase/i }).click(); await expect(page).toHaveURL(/contacts\/$/); await page.goto(`/admin/enquiries/?q=${encodeURIComponent(name)}`); await expect(page.getByRole("link", { name })).toHaveCount(0); });

test("an agency keeps private documents private", async ({ page, playwright }) => {
  const name = `TEST Agency ${uid()}`; await page.goto("/admin/agencies/"); await page.getByRole("button", { name: /Add agency/ }).click(); await field(page, "Name").or(field(page, "Agency name")).first().fill(name); const w = dialog(page).getByLabel("Website", { exact: true }); if (await w.evaluateAll((l) => l.some((x) => x.tagName === "SELECT"))) await w.selectOption("spain"); await dialog(page).locator("button[type=submit]").click();
  await expect(page).toHaveURL(/agencies\/[0-9a-f-]{36}/); await page.getByLabel("Add a document").setInputFiles({ name: "agreement.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 test") }); const link = page.getByRole("link", { name: "agreement.pdf" }); await expect(link).toBeVisible(); const href = (await link.getAttribute("href"))!;
  expect(await (await page.request.get(href)).text()).toContain("%PDF"); const anon = await playwright.request.newContext({ baseURL: "http://localhost:3000", storageState: { cookies: [], origins: [] } }); expect(await (await anon.get(href)).text()).not.toContain("%PDF"); await anon.dispose();
});

test("page texts wait as a draft, go live on publish and can be brought back", async ({ page, request }) => {
  const text = `Tested ${uid()}`; await page.goto("/admin/content/about/"); const h = page.locator("main .field").first(), before = await h.inputValue(); await h.fill(text); await expect(page.getByText("Draft saved, not live yet")).toBeVisible();
  const live = async () => (await (await request.get("/en/about-us/")).text()); expect(await live()).not.toContain(text); await page.getByRole("button", { name: "Publish", exact: true }).click(); await said(page, "Published"); expect(await live()).toContain(text);
  await page.reload(); await page.getByRole("button", { name: "Load as draft" }).first().click(); await dialog(page).getByRole("button", { name: "Load as draft" }).click(); await expect(h).toHaveValue(before); await page.getByRole("button", { name: "Publish", exact: true }).click(); await said(page, "Published"); expect(await live()).toContain(before.replace(/'/g, "&#x27;"));
});
test("a changed fact about a place shows in the homepage comparison", async ({ page, request }) => {
  await page.goto("/admin/places/"); await page.getByRole("link", { name: "Madrid", exact: true }).first().click(); const f = page.getByLabel("Text", { exact: true }).first(); await expect(f).toHaveValue(/big-city/); const was = await f.inputValue();
  for (const v of [`TEST fact ${uid()}`, was]) { await f.fill(v); await page.getByRole("button", { name: "Update" }).click(); await expect(async () => expect(await (await request.get("/en/")).text()).toContain(v)).toPass({ timeout: 20_000 }); }
});
test("a legal guide can't go out before it is reviewed", async ({ page, request }) => {
  const title = `TEST guide ${uid()}`; await page.goto("/admin/guides/new/"); await field(page, "Title").fill(title); await field(page, "Short summary").fill("Short"); await page.getByRole("textbox", { name: "Guide text" }).click(); await page.keyboard.insertText("Body text for the guide. ".repeat(12)); await page.getByLabel("This guide covers legal or tax matters").check(); await page.getByRole("button", { name: "Save draft" }).click(); await expect(page).toHaveURL(/guides\/[0-9a-f-]{36}/);
  await page.getByRole("button", { name: "Publish" }).click(); await expect(page.getByRole("alert").filter({ hasText: /review/i }).first()).toBeVisible(); await field(page, "Review").selectOption("approved"); await field(page, "Reviewed by").fill("TEST Lawyer"); await field(page, "Review date").fill("2026-12-01"); await page.getByRole("button", { name: "Publish" }).click(); await said(page, "Saved and live"); expect(await (await request.get("/en/blog/")).text()).toContain(title);
  await page.getByRole("button", { name: "Delete guide" }).click(); await dialog(page).getByRole("button", { name: "Delete guide" }).click(); await expect(page).toHaveURL(/guides\/$/); await expect.poll(async () => (await (await request.get("/en/blog/")).text()).includes(title), { timeout: 10_000 }).toBe(false);
});
test("a new redirect works within a minute and loops are refused", async ({ page, request }) => {
  test.setTimeout(100_000); const from = `/en/old-${uid()}/`; await page.goto("/admin/redirects/"); const add = async (a: string, b: string) => { await page.getByRole("button", { name: "Add redirect" }).click(); await dialog(page).getByLabel("Website").selectOption("spain"); await field(page, "Old address").fill(a); await field(page, "New address").fill(b); await dialog(page).getByRole("button", { name: "Save" }).click(); };
  await add(from, "/en/sell/"); await said(page, /Redirect saved/); await expect.poll(async () => (await request.get(from, { maxRedirects: 0 })).headers().location, { timeout: 65_000 }).toContain("/en/sell/"); await page.goto("/admin/redirects/"); await add(`${from}x/`, `${from}x/`); await expect(page.getByRole("alert").first()).toBeVisible();
});
test("settings and photographs reach the website", async ({ page, request }) => {
  await page.goto("/admin/settings/"); const n = `+34 971 ${Math.floor(100000 + Math.random() * 899999)}`; await field(page, "Phone").fill(n); await page.getByRole("button", { name: "Save contact details" }).click(); await said(page, "Settings saved"); expect(await (await request.get("/en/contact-us/")).text()).toContain(n);
  await page.goto("/admin/media/"); const count = await page.locator("main ul li").count(); await page.getByLabel("Upload photographs").setInputFiles({ name: "lib.jpg", mimeType: "image/jpeg", buffer: await photo("#475") }); await page.getByText("No description").first().click(); await dialog(page).getByLabel("Description").fill(`Library ${uid()}`); await dialog(page).getByRole("button", { name: "Save" }).click(); await said(page, "Saved"); expect(count).toBeGreaterThan(0);
  await page.locator("main ul li button").nth(3).click(); await dialog(page).getByRole("button", { name: "Delete" }).click(); await page.getByRole("dialog").last().getByRole("button", { name: "Delete photograph" }).click(); await expect(page.getByRole("alert").first()).toBeVisible();
});
test("the website selector narrows every list", async ({ page }) => { await page.goto("/admin/properties/"); await page.getByRole("combobox", { name: "Website", exact: true }).first().selectOption("italy"); await expect(page.locator("main")).toContainText("IT-0001"); await expect(page.locator("main")).not.toContainText(/ES-\d{4}/); await page.goto("/admin/enquiries/"); await expect(page.locator("main")).not.toContainText(/ES-\d{4}/); await page.getByRole("combobox", { name: "Website", exact: true }).first().selectOption("all"); await expect(page.locator("main").getByRole("link", { name: /TEST/ }).first()).toBeVisible(); });

test("a colleague is invited, chooses a password and sees only editor work", async ({ page, browser }) => {
  test.setTimeout(80_000); const email = `editor-${uid()}@example.test`; await page.goto("/admin/users/"); await page.getByRole("button", { name: "Invite" }).click(); await field(page, "Email").fill(email); await field(page, "Name").fill("TEST Colleague"); await dialog(page).getByLabel("Spain").check(); await dialog(page).getByRole("button", { name: "Send invitation" }).click(); await said(page, /Invitation sent/);
  const link = (await mailTo(email))[0].link!, c = await browser.newContext({ storageState: { cookies: [], origins: [] } }), p = await c.newPage(); await p.goto(link); await p.getByRole("button", { name: "Continue" }).click(); await p.getByLabel(/New password/).fill("a-good-long-password"); await p.getByLabel("Repeat the password").fill("a-good-long-password"); await p.locator("button[type=submit]").first().click(); await expect(p.getByRole("heading", { name: "Overview" })).toBeVisible();
  await expect(p.getByRole("navigation", { name: "Admin" }).getByRole("link", { name: "Enquiries" })).toHaveCount(0); await p.goto(link); await p.getByRole("button", { name: "Continue" }).click(); await expect(p.getByText(/expired|already|no longer/i)).toBeVisible();
  const row = page.getByRole("row", { name: new RegExp(email) }); await row.getByRole("button", { name: "Close account" }).click(); await dialog(page).getByRole("button", { name: "Close account" }).click(); await said(page, "Account closed"); await p.goto("/admin/properties/"); await expect(p).toHaveURL(/login/); await c.close();
});
test.describe("editor", () => {
  test.use({ storageState: ".auth/editor.json" });
  test("can't open client, money or account pages or exports", async ({ page }) => {
    for (const u of ["enquiries", "contacts", "agencies", "deals", "analytics", "users", "settings"]) { const r = await page.goto(`/admin/${u}/`), t = await page.locator("main").innerText().catch(() => ""); expect(`${r!.status()} ${page.url()} ${t}`).toMatch(/404|\/admin\/$|\/admin\/ |isn't here|not allowed/); expect(t).not.toMatch(/@example\.test/); }
    for (const u of ["/admin/api/export/", "/admin/api/export/?kind=contacts"]) expect((await page.request.get(u, { maxRedirects: 0 })).status()).not.toBe(200);
    await page.goto("/admin/"); await expect(page.getByText("Latest enquiries")).toHaveCount(0); await expect(page.getByRole("combobox", { name: "Website", exact: true })).toHaveCount(0);
  });
  test("can edit a home", async ({ page }) => { await page.goto("/admin/properties/?q=ES-0005"); await page.getByRole("link", { name: /Seafront/ }).first().click(); await field(page, "Internal notes").fill(`note ${uid()}`); await page.getByRole("button", { name: "Update property" }).click(); await said(page, "Property updated"); });
});

import { expect, test } from "@playwright/test";
import { noOverflow } from "./helpers";
for (const u of ["", "properties/", "properties/import/", "enquiries/", "enquiries/?view=board", "contacts/", "agencies/", "deals/", "deals/new/", "places/", "guides/", "content/", "content/home/", "content/questions/", "media/", "analytics/", "redirects/", "users/", "settings/"]) test(`/admin/${u} fits a phone`, async ({ page }) => { await page.goto(`/admin/${u}`); await expect(page.locator("h1")).toBeVisible(); await noOverflow(page); });
test("a home can be edited on a phone", async ({ page }) => {
  await page.goto("/admin/"); await page.getByRole("button", { name: "Menu" }).click(); await page.getByRole("dialog").getByRole("link", { name: "Properties" }).click(); await expect(page.getByRole("heading", { name: "Properties" })).toBeVisible(); await page.getByRole("button", { name: /Search and filter/ }).click(); await page.getByPlaceholder("Title or reference").fill("ES-0006"); await page.getByRole("button", { name: "Apply" }).click();
  await page.getByRole("link", { name: /Penthouse/ }).first().click(); await expect(page.getByLabel("Title", { exact: true })).toBeVisible(); await noOverflow(page); await page.getByLabel("Parking spaces").fill("2"); await page.getByRole("button", { name: "Update property" }).click(); await expect(page.getByText("Property updated")).toBeVisible();
});

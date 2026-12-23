import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { expect, test as setup } from "@playwright/test";
import { TOTP } from "otpauth";
const KEY = ".auth/totp";
setup("owner signs in with two steps", async ({ page }) => {
  mkdirSync(".auth", { recursive: true });
  await page.goto("/admin/properties/"); await expect(page).toHaveURL(/login/);
  await page.getByLabel("Email").fill("owner@example.test"); await page.getByLabel("Password").fill("wrong-password-123"); await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.locator('form [role=alert]')).toBeVisible();
  await page.getByLabel("Email").fill("owner@example.test"); await page.getByLabel("Password").fill("local-test-password-1"); await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/security/);
  // The password alone opens nothing.
  await page.goto("/admin/enquiries/"); await expect(page).toHaveURL(/security/);
  const code = page.getByLabel("6-digit code from the app"), key = page.getByTestId("totp-secret");
  await expect(page.getByRole("button", { name: /Verify|Turn on/ })).toBeEnabled();
  if (await key.count()) writeFileSync(KEY, (await key.innerText()).trim());
  if (!existsSync(KEY)) throw new Error("Two-factor is already on for this database. Run npm run e2e:prepare.");
  await code.fill(new TOTP({ secret: readFileSync(KEY, "utf8") }).generate()); await page.getByRole("button", { name: /Verify|Turn on/ }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible(); await page.context().storageState({ path: ".auth/owner.json" });
});
for (const who of ["editor", "editor-italy"]) setup(`${who} signs in`, async ({ page }) => {
  mkdirSync(".auth", { recursive: true }); await page.goto("/admin/");
  await page.getByLabel("Email").fill(`${who}@example.test`); await page.getByLabel("Password").fill("local-test-password-1"); await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible(); await page.context().storageState({ path: `.auth/${who}.json` });
});

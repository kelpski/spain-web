import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
for (const url of ["/en/", "/en/properties/", "/en/properties/?view=map", "/en/properties/test-villa-with-garden-and-pool/", "/en/barcelona/", "/en/mallorca/", "/en/mallorca/palma/", "/en/how-it-works/", "/en/sell/", "/en/contact-us/", "/en/photo-credits/", "/en/about-us/", "/en/blog/"]) test(`accessibility ${url}`, async ({ page }) => {
  await page.goto(url); const r = await new AxeBuilder({ page: page as never }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze(); expect(r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.html.slice(0, 160)).join(" | ")}`)).toEqual([]);
});

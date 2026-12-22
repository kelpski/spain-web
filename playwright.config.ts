import { defineConfig, devices } from "@playwright/test";
/** Needs the local database and gateway; see docs/development.md. Prepare with `npm run e2e:prepare`. */
const owner = { storageState: ".auth/owner.json" };
export default defineConfig({
  testDir: "tests/e2e", timeout: 40_000, expect: { timeout: 8_000 }, workers: 4, fullyParallel: true, reporter: "list", forbidOnly: true,
  use: { baseURL: "http://localhost:3000", trace: "off", actionTimeout: 10_000, contextOptions: { reducedMotion: "reduce" }, launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {} },
  projects: [
    { name: "setup", testMatch: "auth.setup.ts" },
    { name: "public-desktop", testMatch: /public|a11y-public/, use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "public-mobile", testMatch: /public|a11y-public/, use: { ...devices["Pixel 7"] } },
    { name: "admin", testMatch: /admin/, testIgnore: /phone/, dependencies: ["setup"], use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 }, ...owner } },
    { name: "admin-phone", testMatch: /admin-phone/, dependencies: ["setup"], use: { ...devices["Pixel 7"], ...owner } },
  ],
  webServer: [
    { command: "npm run gateway", url: "http://127.0.0.1:54321/_dev/health", reuseExistingServer: true },
    { command: "npm run start", url: "http://localhost:3000/en/", reuseExistingServer: true },
  ],
});

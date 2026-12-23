/** Public configuration. Secrets live in env.server.ts so they can never reach a browser bundle. */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "http://127.0.0.1:54321";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "missing-key";
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
export const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN ?? "";
export const PLAUSIBLE_SRC = process.env.NEXT_PUBLIC_PLAUSIBLE_SRC || "https://plausible.io/js/script.js";
export const MAP_STYLE_URL = process.env.NEXT_PUBLIC_MAP_STYLE_URL ?? "";
/** Only the live deployment sets this to "production": it switches on indexing and hides every test record. */
export const IS_PRODUCTION = process.env.NEXT_PUBLIC_APP_ENV === "production";
/** The browser never talks to the database itself, so page scripts must not be able to read the session. */
export const SESSION_COOKIE = { httpOnly: true, sameSite: "lax" as const, path: "/", secure: process.env.NODE_ENV === "production" && !/^http:\/\/(localhost|127\.0\.0\.1)/.test(SUPABASE_URL) };
export const mediaUrl = (path: string) => `${SUPABASE_URL}/storage/v1/object/public/media/${path}`;
/** The public address of a website. Away from the live domains each website still needs its own, or links would lead to the other one. */
export function siteOrigin(site: string, host?: string | null) {
  if (IS_PRODUCTION && host) return `https://${host}`;
  const base = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  return site === "italy" ? process.env.NEXT_PUBLIC_BASE_URL_ITALY || base.replace("//localhost", "//italy.localhost") : base;
}

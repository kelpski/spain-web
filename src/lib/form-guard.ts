import "server-only";
import { createHmac } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { IS_PRODUCTION } from "./env";
import { secrets } from "./env.server";
import { routingTable, siteForRequest } from "./site-host";

export const no = (status: number, error: string, extra: object = {}) => NextResponse.json({ error, ...extra }, { status });
export const UNREADABLE = "The form could not be read. Reload the page and try again.";

/** What every public form checks first: it was sent from our own page, for a known website, and is not enormous. */
export async function formRequest(req: NextRequest): Promise<{ site: string; json: unknown; ip: string } | { stop: NextResponse }> {
  const origin = req.headers.get("origin"), host = req.headers.get("host") ?? "";
  if (origin && new URL(origin).host !== host) return { stop: no(403, "This request came from another website.") };
  const site = siteForRequest(host, (await routingTable()).domains, (n) => req.cookies.get(n)?.value);
  if (!site) return { stop: no(404, "Unknown website.") };
  const raw = await req.text();
  if (raw.length > 30_000) return { stop: no(413, "That message is too long.") };
  const ip = req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "";
  try { return { site, json: JSON.parse(raw), ip }; } catch { return { stop: no(400, UNREADABLE) }; }
}
export async function human(token: string | undefined, ip: string) {
  if (!secrets.turnstile) return !IS_PRODUCTION; // the live site refuses to run without spam protection
  if (!token) return false;
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: new URLSearchParams({ secret: secrets.turnstile, response: token, remoteip: ip }), signal: AbortSignal.timeout(8000) });
    return ((await r.json()) as { success: boolean }).success;
  } catch { return false; }
}
export const NOT_HUMAN = "We couldn't confirm you're a person. Reload the page and try again.";
export const hashIp = (ip: string) => (ip && secrets.hash ? createHmac("sha256", secrets.hash).update(ip).digest("hex") : null);

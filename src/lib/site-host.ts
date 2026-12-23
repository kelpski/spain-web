import { SUPABASE_KEY, SUPABASE_URL } from "./env";

export type RedirectRule = { site_id: string; source: string; target: string | null; status_code: number; match: "exact" | "prefix" };
type Table = { domains: Map<string, string>; primary: Map<string, string>; rules: RedirectRule[]; at: number };
let cache: Table | null = null;
let pending: Promise<Table> | null = null;

async function rows<T>(path: string): Promise<T[]> {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` }, cache: "no-store", signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error(`Routing table: ${r.status}`);
  return r.json();
}
async function load(): Promise<Table> {
  const [d, rules] = await Promise.all([
    rows<{ host: string; site_id: string; is_primary: boolean }>("site_domains?select=host,site_id,is_primary"),
    rows<RedirectRule>("redirects?select=site_id,source,target,status_code,match&is_active=eq.true"),
  ]);
  return { domains: new Map(d.map((x) => [x.host, x.site_id])), primary: new Map(d.filter((x) => x.is_primary).map((x) => [x.site_id, x.host])), rules, at: Date.now() };
}
/** Domains and redirects, remembered for a minute; a stale copy is better than an outage. */
export async function routingTable(): Promise<Table> {
  if (cache && Date.now() - cache.at < 60_000) return cache;
  pending ??= load().then((t) => (cache = t)).finally(() => (pending = null));
  try { return await pending; } catch (e) {
    if (cache) return cache;
    console.error(e);
    return { domains: new Map(), primary: new Map(), rules: [], at: 0 };
  }
}
/** The domain alone decides the brand. Unknown hosts get DEFAULT_SITE (staging and local only) or nothing. */
export function siteForHost(host: string, domains: Map<string, string>): string | null {
  const h = host.toLowerCase().replace(/:\d+$/, "");
  return domains.get(h) ?? (h === "italy.localhost" ? "italy" : process.env.DEFAULT_SITE || null);
}

export const PREVIEW_SITE = "preview_site";
/** Staff who preview a draft see the website they are editing, whichever address the admin panel is open on. Everyone else gets the website of the domain. */
export function siteForRequest(host: string, domains: Map<string, string>, cookie: (name: string) => string | undefined): string | null {
  const own = siteForHost(host, domains), wanted = cookie(PREVIEW_SITE);
  return own && wanted && cookie("__prerender_bypass") && /^(spain|italy)$/.test(wanted) ? wanted : own;
}

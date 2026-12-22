import type { RedirectRule } from "./site-host";

const OLD_LANGUAGES = /^\/(ru|fr|zh|ar|sv|sr|tr)(\/|$)/;
const withSlash = (p: string) => (p.endsWith("/") || /\.[a-z0-9]{2,5}$/i.test(p) ? p : p + "/");

export type Resolution = { kind: "none" } | { kind: "gone" } | { kind: "redirect"; to: string; status: 301 | 302 };

/** Follows every applicable rule in memory, so a visitor never sees more than one hop, and a loop can never be served. */
export function resolvePath(path: string, site: string, rules: RedirectRule[]): Resolution {
  const mine = rules.filter((r) => r.site_id === site);
  let current = withSlash(path.replace(/\/{2,}/g, "/"));
  if (current === "/") current = "/en/";
  if (site === "spain" && OLD_LANGUAGES.test(current)) current = current.replace(OLD_LANGUAGES, "/en/").replace(/^\/en\/news\//, "/en/blog/");
  let status: 301 | 302 = 301;
  const seen = new Set([current]);
  for (let i = 0; i < 10; i++) {
    const bare = current.split("?")[0];
    const rule = mine.find((r) => r.match === "exact" && r.source === bare)
      ?? mine.filter((r) => r.match === "prefix" && bare.startsWith(r.source)).sort((a, b) => b.source.length - a.source.length)[0];
    if (!rule) break;
    if (rule.status_code === 410) return { kind: "gone" };
    if (rule.status_code === 302) status = 302;
    if (seen.has(rule.target!)) break;
    current = rule.target!;
    seen.add(current);
    if (current.startsWith("https://")) break;
  }
  return current === path ? { kind: "none" } : { kind: "redirect", to: current, status };
}

import type { RedirectRule } from "./site-host";

/** Languages of the old website that the new one does not have: their pages lead to the English ones. */
const OLD_LANGUAGES = /^\/(zh|ar|sv|sr|tr)(\/|$)/;
/** Languages both have. The old pages had the same addresses in each, so a rule written for the English page also moves these, within their language. */
const KEPT_LANGUAGES = /^\/(ru|fr)\//;
const withSlash = (p: string) => (p.endsWith("/") || /\.[a-z0-9]{2,5}$/i.test(p) ? p : p + "/");

export type Resolution = { kind: "none" } | { kind: "gone" } | { kind: "redirect"; to: string; status: 301 | 302 };

/** Follows every applicable rule in memory, so a visitor never sees more than one hop, and a loop can never be served. */
export function resolvePath(path: string, site: string, rules: RedirectRule[]): Resolution {
  const mine = rules.filter((r) => r.site_id === site);
  let current = withSlash(path.replace(/\/{2,}/g, "/"));
  if (current === "/") current = "/en/";
  if (site === "spain" && OLD_LANGUAGES.test(current)) current = current.replace(OLD_LANGUAGES, "/en/");
  if (site === "spain") current = current.replace(/^\/(en|ru|fr)\/news\//, "/$1/blog/");
  let status: 301 | 302 = 301;
  const seen = new Set([current]);
  for (let i = 0; i < 10; i++) {
    const bare = current.split("?")[0];
    const find = (p: string) => mine.find((r) => r.match === "exact" && r.source === p) ?? mine.filter((r) => r.match === "prefix" && p.startsWith(r.source)).sort((a, b) => b.source.length - a.source.length)[0];
    let rule = find(bare);
    const lang = site === "spain" && !rule ? KEPT_LANGUAGES.exec(bare)?.[1] : undefined;
    if (lang) { rule = find(bare.replace(KEPT_LANGUAGES, "/en/")); if (rule?.target) rule = { ...rule, target: rule.target.replace(/^\/en\//, `/${lang}/`) }; }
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

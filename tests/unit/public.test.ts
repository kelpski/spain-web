import { describe, expect, it } from "vitest";
import { forms, sourceOf } from "@/lib/enquiry";
import { clip, slugify, waLink } from "@/lib/format";
import { resolvePath } from "@/lib/redirects";
import { cleanHtml } from "@/lib/sanitize";
import { activeChips, parseFilters, toQuery } from "@/lib/search";
import type { RedirectRule } from "@/lib/site-host";

describe("search addresses", () => {
  it("survives a round trip", () => {
    const q = "?region=mallorca&area=palma,soller&type=villa&minPrice=500000&maxPrice=2000000&beds=3&pool=true&sort=price-asc&view=map&page=2";
    const once = toQuery(parseFilters(Object.fromEntries(new URLSearchParams(q))));
    expect(toQuery(parseFilters(Object.fromEntries(new URLSearchParams(once))))).toBe(once);
    for (const part of ["area=palma,soller", "minPrice=500000", "pool=true", "view=map", "page=2"]) expect(once).toContain(part);
  });
  it("ignores nonsense instead of guessing", () => {
    const f = parseFilters({ type: "castle,villa", beds: "-2", minPrice: "abc", area: "pal'ma;drop,palma", sort: "constructor", page: "0", pool: "yes" });
    expect(f).toMatchObject({ type: ["villa"], area: ["palma"], sort: "newest", page: 1 });
    expect([f.beds, f.minPrice, f.pool]).toEqual([undefined, undefined, undefined]);
  });
  it("gives every active filter its own chip that removes only itself", () => {
    const f = parseFilters({ area: "palma,soller", beds: "3", pool: "true", page: "4" }), chips = activeChips(f, { regions: {}, areas: { palma: "Palma" }, lifestyles: {}, features: { pool: "Swimming pool" } });
    expect(chips.map((c) => c.label)).toEqual(["Palma", "soller", "3+ bedrooms", "Swimming pool"]);
    expect(chips[0].without).toMatchObject({ area: ["soller"], beds: 3, page: 1 });
  });
});

const rule = (source: string, target: string | null, o: Partial<RedirectRule> = {}) => ({ site_id: "spain", source, target, status_code: target ? 301 : 410, match: "exact", ...o }) as RedirectRule;
describe("redirects", () => {
  const rules = [rule("/en/a/", "/en/b/"), rule("/en/b/", "/en/c/"), rule("/en/x/", "/en/y/"), rule("/en/y/", "/en/x/"), rule("/en/old/", "/en/properties/", { match: "prefix" }), rule("/en/old/gone/", null), rule("/en/only-italy/", "/en/", { site_id: "italy" })];
  it("reaches the final page in one hop", () => expect(resolvePath("/en/a", "spain", rules)).toEqual({ kind: "redirect", to: "/en/c/", status: 301 }));
  it("prefers the exact rule over a prefix", () => { expect(resolvePath("/en/old/gone/", "spain", rules)).toEqual({ kind: "gone" }); expect(resolvePath("/en/old/else/", "spain", rules)).toMatchObject({ to: "/en/properties/" }); });
  it("never loops", () => expect(["redirect", "none"]).toContain(resolvePath("/en/x/", "spain", rules).kind));
  it("keeps websites apart", () => expect(resolvePath("/en/only-italy/", "spain", rules)).toEqual({ kind: "none" }));
  it("sends the root and retired languages to English", () => { expect(resolvePath("/", "spain", [])).toMatchObject({ to: "/en/" }); expect(resolvePath("/zh/about-us/", "spain", [])).toMatchObject({ to: "/en/about-us/", status: 301 }); });
  it("keeps the languages both websites have, old addresses included", () => { expect(resolvePath("/ru/about-us/", "spain", rules)).toEqual({ kind: "none" }); expect(resolvePath("/fr/old/x/", "spain", rules)).toEqual({ kind: "redirect", to: "/fr/properties/", status: 301 }); expect(resolvePath("/ru/old/gone/", "spain", rules)).toEqual({ kind: "gone" }); expect(resolvePath("/ru/news/a/", "spain", rules)).toMatchObject({ to: "/ru/blog/a/" }); });
});

describe("enquiries", () => {
  const p = { name: "Test Person", email: "person@example.test" };
  it("asks for a number only when it is needed", () => {
    expect(forms.property.safeParse({ ...p, preferred_contact: "email", message: "Hello" }).success).toBe(true);
    expect(forms.property.safeParse({ ...p, preferred_contact: "whatsapp", message: "Hello" }).error?.issues[0].path).toEqual(["phone"]);
    expect(forms.seller.safeParse({ ...p, location: "Palma", property_type: "villa" }).success).toBe(false);
  });
  it("rejects wrong emails and unknown options", () => { expect(forms.contact.safeParse({ ...p, email: "nope", message: "x" }).success).toBe(false); expect(forms.requirements.safeParse({ ...p, budget: "toString" }).success).toBe(false); });
  it("names the source", () => {
    expect(sourceOf({ utm_source: "IG", referrer: "https://google.com" })).toBe("instagram");
    expect(sourceOf({ referrer: "https://www.google.es/search" })).toBe("google"); expect(sourceOf({ referrer: "https://www.example.org/x" })).toBe("example.org"); expect(sourceOf({})).toBe("direct");
  });
});

describe("text", () => {
  it("removes scripts and unsafe links", () => { const h = cleanHtml('<p onclick="x()">Hi<script>alert(1)</script></p><a href="javascript:alert(1)">a</a><img src=x onerror=1>'); expect(h).not.toMatch(/script|onclick|onerror|<img/); expect(h).toContain("<p>Hi</p>"); });
  it("makes addresses, WhatsApp links and excerpts", () => { expect(slugify("Port d'Andratx – Sóller")).toMatch(/^port-d-?andratx-soller$/); expect(waLink("+34 600 000 000", "a & b")).toBe("https://wa.me/34600000000?text=a%20%26%20b"); expect(clip("one two three", 9).length).toBeLessThanOrEqual(9); });
});

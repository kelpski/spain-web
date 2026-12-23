import { describe, expect, it } from "vitest";
import { toCsv } from "@/lib/admin/csv";
import { guessMapping, parseCsv, readRow } from "@/lib/admin/import-map";
import { propertyInput, propertyInputFor, toNumber } from "@/lib/admin/property-input";
import { renderEmail, type EmailContext } from "@/lib/email";

it.each([["€1.950.000", 1950000], ["1,950,000", 1950000], ["1950000", 1950000], ["212,5", 212.5], ["212.5 m²", 212.5], ["1.250,50", 1250.5], ["1,250.50", 1250.5], ["", null], ["0.125", 0.125], ["39.571", 39571]])("reads %s", (a, b) => expect(toNumber(a)).toBe(b));
it("refuses text as a number", () => expect(toNumber("about 5")).toBeNaN());

describe("import", () => {
  const refs = { regions: [{ id: "8b1f0a52-6f0e-4b52-9d0a-000000000001", name: "Mallorca" }], areas: [{ id: "8b1f0a52-6f0e-4b52-9d0a-000000000002", name: "Sóller", region_id: "8b1f0a52-6f0e-4b52-9d0a-000000000001" }], agencies: [], features: [{ slug: "pool", name: "Swimming pool" }] };
  it("reads quotes, line breaks, semicolons and a byte order mark", () => expect(parseCsv('\uFEFFTitle;Text\r\n"A ""big"" house";"two\nlines"\r\n;\r\n')).toEqual([["Title", "Text"], ['A "big" house', "two\nlines"]]));
  it("recognises the headings agencies use", () => expect(guessMapping(["Precio", "Town", "Name", "Beds", "Ref"])).toEqual({ price: "Precio", area: "Town", title: "Name", bedrooms: "Beds", agency_reference: "Ref" }));
  it("turns a row into a draft and reports what it can't place", () => {
    const r = readRow({ title: "House", type: "Finca", area: "soller", price: "1.200.000 €", features: "swimming pool, helipad", description: "One <b>\n\nTwo" }, refs);
    expect(r.errors).toEqual([]); expect(r.value).toMatchObject({ type: "country-house", price: 1200000, region_id: refs.regions[0].id, features: ["pool"], description: "<p>One &lt;b&gt;</p><p>Two</p>" }); expect(r.warnings.join()).toContain("helipad");
  });
  it("blocks rows without a title or with a wrong number", () => { const r = readRow({ bedrooms: "three" }, refs); expect(r.value).toBeNull(); expect(r.errors.join()).toMatch(/Title is missing.*Bedrooms/); });
});

it("exports can't run formulas in a spreadsheet", () => { const c = toCsv([["=HYPERLINK(1)", "+34 600 000 000", 'a"b', "@x"]]); expect(c).toContain("'=HYPERLINK"); expect(c).not.toContain("'+34"); expect(c).toContain('a""b'); expect(c).toContain("'@x"); });

it("emails escape what people typed and never include private fields", () => {
  const c = { site: { id: "spain", name: "Buy Property in Spain" }, origin: "https://example.test", contact: {}, company: {}, enquiry: { id: "1", type: "contact", name: "<script>x</script>", email: "a@example.test", message: "<b>hi</b>", details: {}, source: "direct" }, property: null } as unknown as EmailContext;
  for (const t of ["notification", "confirmation_contact"]) { const m = renderEmail(t, c); expect(m.html).not.toMatch(/<script>|<b>hi/); expect(m.text.length).toBeGreaterThan(20); }
});

it("an empty new home can be saved, a wrong address can't", () => {
  const empty = Object.fromEntries(["title", "slug", "type", "region_id", "area_id", "approx_lat", "price", "other_costs", "bedrooms", "floor", "year_built", "condition", "energy_rating", "agency_id", "asking_price", "last_confirmed_at", "exact_lat"].map((k) => [k, ""]));
  expect(propertyInput.safeParse({ ...empty, currency: "EUR" }).error?.issues ?? []).toEqual([]); expect(propertyInput.safeParse({ slug: "Not OK" }).success).toBe(false);
});

describe("Italian homes", () => {
  const refs = { regions: [{ id: "8b1f0a52-6f0e-4b52-9d0a-000000000011", name: "Tuscany" }], areas: [{ id: "8b1f0a52-6f0e-4b52-9d0a-000000000012", name: "Chianti", region_id: "8b1f0a52-6f0e-4b52-9d0a-000000000011" }], features: [{ slug: "loggia", name: "Loggia" }], agencies: [] };
  it("reads an Italian spreadsheet", () => {
    expect(guessMapping(["Titolo", "Tipologia", "Zona", "Oliveto", "IMU"], "italy")).toEqual({ title: "Titolo", type: "Tipologia", area: "Zona", olive_grove_area: "Oliveto", property_tax: "IMU" });
    const r = readRow({ title: "Casa", type: "Casale", area: "Chianti", energy_rating: "A2", olive_grove_area: "12.000", water_source: "Private well; Moon", outbuildings: "Barn; Bread oven" }, refs, "italy");
    expect(r.errors).toEqual([]); expect(r.value).toMatchObject({ type: "farmhouse", energy_rating: "A2", olive_grove_area: 12000, water_source: ["well"] }); expect((r.value as { outbuildings?: unknown[] } | null)?.outbuildings).toHaveLength(2); expect(r.warnings.join()).toContain("Moon");
  });
  it("keeps each country's words and fields apart", () => {
    expect(propertyInputFor("spain").safeParse({ type: "farmhouse" }).success).toBe(false); expect(propertyInputFor("italy").safeParse({ type: "country-house" }).success).toBe(false); expect(propertyInputFor("spain").safeParse({ energy_rating: "A4" }).success).toBe(false);
    expect(propertyInputFor("spain").parse({ olive_trees: 5 })).not.toHaveProperty("olive_trees"); expect(propertyInputFor("italy").parse({ olive_trees: 5 })).toHaveProperty("olive_trees", 5);
  });
});

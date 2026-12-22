import { CONDITIONS, TYPES } from "../options";
import { slugify } from "../format";
import { propertyInput, issuesOf } from "./property-input";

/** Every column the import understands: key, what it is called, and other names agencies use for it. */
export const COLUMNS: { key: string; label: string; also?: string[] }[] = [
  { key: "title", label: "Title", also: ["name", "titulo", "property title"] }, { key: "type", label: "Property type", also: ["type", "tipo", "category"] },
  { key: "region", label: "Region", also: ["province", "island"] }, { key: "area", label: "Area", also: ["town", "city", "location", "municipality", "zona"] },
  { key: "price", label: "Price", also: ["asking price eur", "precio", "price eur", "sale price"] }, { key: "price_on_request", label: "Price on request", also: ["poa"] },
  { key: "description", label: "Description", also: ["text", "descripcion"] }, { key: "bedrooms", label: "Bedrooms", also: ["beds", "habitaciones", "dormitorios"] }, { key: "bathrooms", label: "Bathrooms", also: ["baths", "banos"] },
  { key: "living_area", label: "Living area m2", also: ["living area", "built area", "built", "size", "m2"] }, { key: "terrace_area", label: "Terrace m2", also: ["terrace"] }, { key: "land_area", label: "Land m2", also: ["plot", "plot size", "land", "parcela"] },
  { key: "parking_spaces", label: "Parking spaces", also: ["parking", "garage"] }, { key: "floor", label: "Floor", also: ["planta"] }, { key: "year_built", label: "Year built", also: ["year", "built year"] }, { key: "condition", label: "Condition" },
  { key: "energy_rating", label: "Energy rating", also: ["energy", "epc"] }, { key: "community_fees", label: "Community fees per month", also: ["community fees", "community"] }, { key: "property_tax", label: "Property tax per year", also: ["ibi", "property tax"] }, { key: "other_costs", label: "Other costs" },
  { key: "features", label: "Features", also: ["amenities"] }, { key: "agency", label: "Agency", also: ["agent"] }, { key: "agency_reference", label: "Agency reference", also: ["ref", "reference", "referencia", "id"] },
  { key: "exact_address", label: "Exact address", also: ["address", "direccion"] }, { key: "exact_lat", label: "Exact latitude", also: ["latitude", "lat"] }, { key: "exact_lng", label: "Exact longitude", also: ["longitude", "lng", "lon"] }, { key: "internal_notes", label: "Internal notes", also: ["notes"] },
];
const norm = (s: string) => slugify(s).replace(/-/g, " ");
export function guessMapping(headers: string[]): Record<string, string> {
  const map: Record<string, string> = {}, used = new Set<string>();
  for (const c of COLUMNS) { const names = [c.label, c.key, ...(c.also ?? [])].map(norm), hit = names.map((n) => headers.find((h) => !used.has(h) && norm(h) === n)).find(Boolean); if (hit) { map[c.key] = hit; used.add(hit); } }
  return map;
}
/** CSV with quotes, line breaks inside quotes, and comma, semicolon or tab between values. */
export function parseCsv(text: string): string[][] {
  const s = text.replace(/^\uFEFF/, ""), first = s.split(/\r?\n/, 1)[0].replace(/"[^"]*"/g, ""), d = [",", ";", "\t"].sort((a, b) => first.split(b).length - first.split(a).length)[0];
  const rows: string[][] = []; let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
    else if (c === '"' && cell === "") q = true;
    else if (c === d) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") { if (c === "\r" && s[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}
export type Refs = { regions: { id: string; name: string }[]; areas: { id: string; name: string; region_id: string }[]; agencies: { id: string; name: string }[]; features: { slug: string; name: string }[] };
const TYPE_WORDS: Record<string, string> = { flat: "apartment", apartamento: "apartment", piso: "apartment", atico: "penthouse", chalet: "villa", house: "villa", finca: "country-house", "country house": "country-house", "country home": "country-house", "town house": "townhouse", adosado: "townhouse", "new build": "new-development", "new development": "new-development", plot: "land", terreno: "land" };
const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]!);
/** One spreadsheet row → checked values, blocking errors and things worth a look. */
export function readRow(raw: Record<string, string>, refs: Refs) {
  const errors: string[] = [], warnings: string[] = [], g = (k: string) => (raw[k] ?? "").trim();
  const find = <T extends { name: string }>(l: T[], v: string) => l.find((x) => norm(x.name) === norm(v));
  const option = (o: Record<string, string>, v: string) => Object.keys(o).find((k) => norm(k) === norm(v) || norm(o[k]) === norm(v));
  const type = g("type") ? (option(TYPES, g("type")) ?? TYPE_WORDS[norm(g("type"))]) : ""; if (type === undefined) warnings.push(`Type “${g("type")}” isn't known and stays empty`);
  const cond = g("condition") ? option(CONDITIONS, g("condition")) : ""; if (cond === undefined) warnings.push(`Condition “${g("condition")}” isn't known and stays empty`);
  const area = g("area") ? find(refs.areas, g("area")) : undefined; if (g("area") && !area) warnings.push(`Area “${g("area")}” isn't on this website`);
  const region = area ? refs.regions.find((r) => r.id === area.region_id) : g("region") ? find(refs.regions, g("region")) : undefined; if (g("region") && !region) warnings.push(`Region “${g("region")}” isn't on this website`);
  const agency = g("agency") ? find(refs.agencies, g("agency")) : undefined; if (g("agency") && !agency) warnings.push(`Agency “${g("agency")}” isn't in your list`);
  const features: string[] = []; for (const w of g("features").split(/[;,|]/).map((x) => x.trim()).filter(Boolean)) { const f = find(refs.features, w); if (f) features.push(f.slug); else warnings.push(`Feature “${w}” isn't in the list`); }
  const por = /^(y|yes|true|1|si|sí|x)$/i.test(g("price_on_request")) || /request|consult/i.test(g("price")), energy = g("energy_rating").toUpperCase(), okEnergy = !energy || /^[A-G]$/.test(energy); if (!okEnergy) warnings.push(`Energy rating “${energy}” isn't A to G and stays empty`);
  const html = /<(p|br|ul|h\d)\b/i.test(g("description")) ? g("description") : g("description").split(/\n\s*\n/).filter((x) => x.trim()).map((x) => `<p>${esc(x.trim()).replace(/\n/g, "<br>")}</p>`).join("");
  if (!g("title")) errors.push("Title is missing");
  const v = propertyInput.safeParse({ title: g("title"), type: type ?? "", region_id: region?.id, area_id: area?.id, description: html, price: por ? "" : g("price"), price_on_request: por, condition: cond ?? "", energy_rating: okEnergy ? energy : "",
    ...Object.fromEntries(["bedrooms", "bathrooms", "living_area", "terrace_area", "land_area", "parking_spaces", "floor", "year_built", "community_fees", "property_tax", "other_costs", "agency_reference", "exact_address", "exact_lat", "exact_lng", "internal_notes"].map((k) => [k, g(k)])), agency_id: agency?.id, features: [...new Set(features)] });
  if (!v.success) for (const [k, m] of Object.entries(issuesOf(v.error))) errors.push(`${COLUMNS.find((c) => c.key === k)?.label ?? k}: ${m.toLowerCase()} (“${raw[k] ?? ""}”)`);
  return { value: v.success ? v.data : null, errors, warnings };
}

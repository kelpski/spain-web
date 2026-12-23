import { z } from "zod";
import { HEATING, LISTED, ROADS, vocabulary, WATER } from "../options";

/** Reads "€1.950.000", "1,950,000", "1950000", "212,5" and "212.5". Returns null for empty and NaN for text that isn't a number. */
export function toNumber(v: unknown): number | null {
  if (v == null || v === "") return null;
  if (typeof v === "number") return v;
  let s = String(v).replace(/[€\s\u00a0]|EUR|m²|m2/gi, "");
  if (!s) return null;
  if (!/^-?[\d.,]+$/.test(s)) return NaN;
  const dot = s.lastIndexOf("."), comma = s.lastIndexOf(",");
  if (dot >= 0 && comma >= 0) s = dot > comma ? s.replace(/,/g, "") : s.replace(/\./g, "").replace(",", ".");
  else if (/^-?[1-9]\d{0,2}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, "");
  else s = s.replace(",", ".");
  return Number(s);
}
const num = (o: { int?: boolean; min?: number; max?: number } = {}) => z.union([z.string(), z.number(), z.null()]).optional().transform((v, ctx) => {
  const n = toNumber(v); if (n === null) return null;
  if (Number.isNaN(n)) ctx.addIssue({ code: "custom", message: "Enter a number" });
  else if (o.int && !Number.isInteger(n)) ctx.addIssue({ code: "custom", message: "Enter a whole number" });
  else if (n < (o.min ?? 0)) ctx.addIssue({ code: "custom", message: o.min ? `Must be at least ${o.min}` : "Can't be negative" });
  else if (n > (o.max ?? 999_999_999)) ctx.addIssue({ code: "custom", message: "This number is too large" });
  return n;
});
const area = num({ min: 1, max: 99_999_999 }), count = num({ int: true, max: 200 }), cost = num();
const str = (n: number) => z.string().trim().max(n, `Keep this under ${n} characters`).nullish().transform((v) => v || null);
const pick = <T extends object>(o: T) => z.string().nullish().transform((v) => v || null).refine((v) => v === null || Object.hasOwn(o, v), "Choose one of the options");
const id = z.union([z.uuid(), z.literal(""), z.null()]).optional().transform((v) => v || null);

const many = (o: object) => z.array(z.string()).max(12).default([]).transform((l) => [...new Set(l.filter((x) => Object.hasOwn(o, x)))]);
const publicFields = (site: string) => { const { types, conditions, energy } = vocabulary(site); return z.object({
  title: z.string().trim().max(140, "Keep the title under 140 characters").default(""),
  slug: z.string().trim().regex(/^([a-z0-9]+(-[a-z0-9]+)*)?$/, "Use lowercase letters, numbers and hyphens").max(120).optional(), // empty until a home is first published
  description: z.string().max(40000).default(""), type: pick(types), region_id: id, area_id: id,
  approx_lat: num({ min: -90, max: 90 }), approx_lng: num({ min: -180, max: 180 }),
  price: num({ min: 1 }), price_on_request: z.boolean().default(false), currency: z.string().regex(/^[A-Z]{3}$/).default("EUR"),
  community_fees: cost, property_tax: cost, other_costs: str(300),
  bedrooms: count, bathrooms: count, living_area: area, terrace_area: area, land_area: area, parking_spaces: count,
  floor: str(60), year_built: num({ int: true, min: 1200, max: 2100 }), condition: pick(conditions),
  energy_rating: z.string().nullish().transform((v) => v || null).refine((v) => v === null || energy.includes(v), "Choose one of the classes"), energy_exempt: z.boolean().default(false),
  nearby: z.array(z.object({ name: z.string().trim().max(80), kind: z.string().trim().max(40), distance: z.string().trim().max(40) })).max(12).default([]).transform((l) => l.filter((x) => x.name)),
  seo: z.object({ title: z.string().trim().max(120).optional(), description: z.string().trim().max(320).optional() }).default({}),
}); };
/** What only an Italian home has. The database refuses these on any other website. */
const italianFields = z.object({
  olive_grove_area: area, vineyard_area: area, woodland_area: area, olive_trees: num({ int: true, max: 100000 }),
  outbuildings: z.array(z.object({ name: z.string().trim().max(80), size: z.union([z.string(), z.number()]).optional().transform((v, c) => { const n = toNumber(v); if (Number.isNaN(n) || (n ?? 0) < 0) { c.addIssue({ code: "custom", message: "Enter each size as a number" }); return ""; } return n ? String(n) : ""; }), state: z.string().max(20).default("") })).max(12).default([]).transform((l) => l.filter((x) => x.name)),
  water_source: many(WATER), heating: many(HEATING), access_road: pick(ROADS), unpaved_metres: num({ int: true, max: 50000 }), listed_status: pick(LISTED), listed_note: str(300), energy_index: num({ max: 2000 }),
});
export const privateFields = z.object({
  agency_id: id, agency_reference: str(80), asking_price: num({ min: 1 }), exact_address: str(300), exact_lat: num({ min: -90, max: 90 }), exact_lng: num({ min: -180, max: 180 }),
  internal_notes: z.string().max(10000).default(""), last_confirmed_at: z.string().nullish().transform((v) => v || null), publication_permission: z.boolean().default(false), permission_note: str(500),
});
const inputFor = (site: string) => publicFields(site).extend(privateFields.shape).extend({ features: z.array(z.string()).max(80).default([]), lifestyles: z.array(z.uuid()).max(20).default([]) });
export const propertyInput = inputFor("spain");
const italianInput = inputFor("italy").extend(italianFields.shape);
/** The fields a home may have on one website. */
export const propertyInputFor = (site: string) => (site === "italy" ? italianInput : propertyInput) as typeof propertyInput;
export const PRIVATE_KEYS = Object.keys(privateFields.shape);
export const issuesOf = (e: z.ZodError) => { const f: Record<string, string> = {}; for (const i of e.issues) f[String(i.path[0])] ??= i.message; return f; };

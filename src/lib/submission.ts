import { z } from "zod";
import { toNumber } from "./admin/property-input";
import { attribution } from "./enquiry";
import { vocabulary } from "./options";

export const MAX_PHOTOS = 12;
const text = (max: number) => z.string().trim().max(max);
const number = (max: number) => z.union([z.string(), z.number()]).optional().transform((v, ctx) => {
  const n = toNumber(v);
  if (n === null) return undefined;
  if (!Number.isFinite(n) || n < 0 || n > max) { ctx.addIssue({ code: "custom", message: "Enter a number" }); return z.NEVER; }
  return n || undefined;
});
/** What someone tells us about the home they want to sell. */
export const submissionFor = (site: string) => { const { types, conditions } = vocabulary(site); return z.object({
  property_type: z.string().refine((v) => Object.hasOwn(types, v), "Choose one of the options"),
  location: text(200).min(2, "Tell us where the property is"),
  asking_price: number(999_999_999), bedrooms: number(200), bathrooms: number(200), living_area: number(99_999), land_area: number(99_999_999),
  condition: z.string().optional().transform((v) => v || undefined).refine((v) => !v || Object.hasOwn(conditions, v), "Choose one of the options"),
  features: z.array(z.string().regex(/^[a-z0-9-]{1,60}$/)).max(60).default([]),
  description: text(6000).min(30, "Describe the home in a few sentences"),
  name: text(120).min(2, "Enter your name"),
  email: text(200).pipe(z.email("Enter an email address like name@example.com")),
  phone: text(40).regex(/^\+?[\d\s().-]{6,}$/, "Enter a phone number, including the country code"),
  allowed: z.literal(true, "Please confirm that you may offer this home for sale"),
}); };
export const submissionEnvelope = z.object({
  fields: z.record(z.string(), z.unknown()), photos: z.number().int().min(0).max(MAX_PHOTOS), lang: z.string().regex(/^[a-z]{2}$/), idempotency_key: z.uuid(),
  turnstile: z.string().max(4000).optional(), website: z.string().max(200).optional(), attribution: attribution.default({}),
});
/** Where the photographs wait, out of public reach, until the Owner decides. */
export const photoPaths = (id: string, n: number) => Array.from({ length: n }, (_, i) => `submissions/${id}/${i + 1}.jpg`);

import { z } from "zod";
import { BUDGETS, TIMEFRAMES, vocabulary } from "./options";

const text = (max: number) => z.string().trim().max(max);
const opt = (max: number) => text(max).optional().transform((v) => v || undefined);
const keyOf = <T extends object>(o: T) => z.string().refine((v) => Object.hasOwn(o, v), "Choose one of the options");
const optKey = <T extends object>(o: T) => z.union([z.literal(""), keyOf(o)]).optional().transform((v) => v || undefined);

const person = {
  name: text(120).min(2, "Enter your name"),
  email: z.string().trim().max(200).pipe(z.email("Enter an email address like name@example.com")),
};
const phone = opt(40).refine((v) => !v || /^\+?[\d\s().-]{6,}$/.test(v), "Enter a phone number, including the country code");
const requiredPhone = text(40).regex(/^\+?[\d\s().-]{6,}$/, "Enter a phone number, including the country code");

export const formsFor = (site: string) => { const TYPES = vocabulary(site).types; return {
  property: z.object({ ...person, phone, preferred_contact: z.enum(["email", "phone", "whatsapp"]), message: text(4000).min(1, "Write a short message") })
    .superRefine((v, ctx) => {
      if (v.preferred_contact !== "email" && !v.phone) ctx.addIssue({ code: "custom", path: ["phone"], message: `Add your number so we can reach you by ${v.preferred_contact === "phone" ? "phone" : "WhatsApp"}` });
    }),
  requirements: z.object({ ...person, phone, area: opt(60), property_type: optKey(TYPES), budget: optKey(BUDGETS), timeframe: optKey(TIMEFRAMES), message: opt(4000) }),
  seller: z.object({ ...person, phone: requiredPhone, location: text(200).min(2, "Tell us where the property is"), property_type: keyOf(TYPES), asking_price: opt(40), message: opt(4000) }),
  contact: z.object({ ...person, message: text(4000).min(1, "Write a short message") }),
} as const; };
export const forms = formsFor("spain");
export type FormType = keyof typeof forms;

export const attribution = z.object({
  landing_page: opt(500), submission_page: opt(500), referrer: opt(500),
  utm_source: opt(100), utm_medium: opt(100), utm_campaign: opt(100), utm_content: opt(100),
}).partial();

export const envelope = z.object({
  type: z.enum(["property", "requirements", "seller", "contact"]),
  fields: z.record(z.string(), z.unknown()),
  property_id: z.uuid().optional(),
  region: opt(60),
  marketing_consent: z.boolean().default(false),
  idempotency_key: z.uuid(),
  turnstile: z.string().max(4000).optional(),
  website: z.string().max(200).optional(), // honeypot: people never see this field
  attribution: attribution.default({}),
});

/** A readable source for lists and reports, taken from the campaign first and the referring site second. */
export function sourceOf(a: z.infer<typeof attribution>): string {
  const known = (s: string) => {
    const h = s.toLowerCase();
    if (h.includes("instagram") || h === "ig") return "instagram";
    if (h.includes("google")) return "google";
    if (h.includes("facebook") || h === "fb") return "facebook";
    if (h.includes("bing")) return "bing";
    if (h.includes("whatsapp") || h.includes("wa.me")) return "whatsapp";
    return null;
  };
  if (a.utm_source) return known(a.utm_source) ?? a.utm_source.toLowerCase().slice(0, 40);
  if (a.referrer) {
    try { const h = new URL(a.referrer).hostname.replace(/^www\./, ""); return known(h) ?? h; } catch { /* not a URL */ }
  }
  return "direct";
}

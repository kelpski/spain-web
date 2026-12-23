import type { Json } from "./types";

/** Describes every editable page once. The admin builds its form from this, and the website falls back to these defaults. */
export type FieldDef =
  | { key: string; label: string; kind: "text" | "textarea" | "richtext" | "image" | "url"; hint?: string }
  | { key: string; label: string; kind: "list"; item: string; fields: FieldDef[]; max?: number; hint?: string };
export type Group = { key: string; label: string; fields: FieldDef[] };

const t = (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "text", hint });
const a = (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "textarea", hint });
const img = (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "image", hint });
const list = (key: string, label: string, item: string, fields: FieldDef[], max?: number): FieldDef => ({ key, label, kind: "list", item, fields, max });
const step = [t("title", "Title"), a("text", "Text")];

export const PAGE_SCHEMAS: Record<string, { title: string; path: string; groups: Group[] }> = {
  home: { title: "Homepage", path: "/", groups: [
    { key: "hero", label: "Opening map", fields: [t("headline", "Headline"), img("image", "Photograph", "Shown for a place that has no photograph of its own. The places themselves are set in Regions and areas.")] },
    { key: "market", label: "All homes", fields: [t("heading", "Heading")] },
    { key: "offer", label: "What we offer", fields: [t("heading", "Heading"), { key: "items", label: "Services", kind: "list", item: "Service", fields: [t("title", "Title"), a("text", "Text"), t("link", "Link text"), t("href", "Page it opens", "For example /areas/")], max: 4 }] },
    { key: "enquiry", label: "Enquiry form on area and guide pages", fields: [t("heading", "Heading"), a("text", "Supporting text"), img("image", "Photograph")] },
    { key: "contact", label: "Contact person on other pages", fields: [t("heading", "Heading")] },
  ] },
  "how-it-works": { title: "How it works", path: "/how-it-works/", groups: [
    { key: "main", label: "Introduction", fields: [t("headline", "Headline"), a("intro", "Introduction"), img("image", "Photograph")] },
    { key: "journey", label: "The buying journey", fields: [list("steps", "Steps", "Step", step)] },
    { key: "roles", label: "Who does what", fields: [t("heading", "Heading"), list("columns", "Roles", "Role", [t("title", "Who"), a("text", "What they do, one item per line")], 3)] },
  ] },
  about: { title: "About us", path: "/about-us/", groups: [
    { key: "main", label: "Introduction", fields: [t("headline", "Headline"), a("intro", "Introduction"), img("image", "Photograph")] },
    { key: "body", label: "Sections", fields: [list("sections", "Sections", "Section", step)] },
    { key: "team", label: "Team", fields: [list("people", "People", "Person", [t("name", "Name"), t("role", "Position"), a("bio", "Short introduction"), img("photo", "Photograph")])] },
  ] },
  sell: { title: "Sell my property", path: "/sell/", groups: [
    { key: "main", label: "Introduction", fields: [t("headline", "Headline"), a("intro", "Introduction"), img("image", "Photograph")] },
    { key: "points", label: "What happens next", fields: [t("heading", "Heading"), list("steps", "Steps", "Step", step)] },
  ] },
  contact: { title: "Contact", path: "/contact-us/", groups: [{ key: "main", label: "Introduction", fields: [t("headline", "Headline"), a("intro", "Introduction")] }] },
  blog: { title: "Blog overview", path: "/blog/", groups: [{ key: "main", label: "Introduction", fields: [t("headline", "Headline"), a("intro", "Introduction")] }] },
  areas: { title: "Locations", path: "/areas/", groups: [
    { key: "main", label: "Introduction", fields: [t("headline", "Headline"), a("intro", "Introduction")] },
    { key: "compare", label: "Compare two areas", fields: [t("heading", "Heading"), a("text", "Supporting text")] },
  ] },
  ...Object.fromEntries([["privacy", "Privacy policy"], ["cookies", "Cookie policy"], ["terms", "Terms and conditions"], ["company-details", "Company details"]].map(([slug, title]) => [slug, {
    title, path: `/${slug}/`, groups: [{ key: "main", label: "Text", fields: [{ key: "body", label: "Approved legal text", kind: "richtext" } as FieldDef] }],
  }])),
};
export const LEGAL = ["privacy", "cookies", "terms", "company-details"];

const rich = (key: string, label: string): FieldDef => ({ key, label, kind: "richtext" });
/** What the Locations page compares, line by line. Filled in on each area. */
export const COMPARE = [["landscape", "Landscape"], ["homes", "Typical homes"], ["sea", "Distance to the sea"], ["airport", "Nearest airport"], ["winter", "Winter"], ["car", "Do you need a car?"]] as const;

const REGION_FIELDS: FieldDef[] = [t("headline", "Headline"), a("lead", "Short introduction", "Also shown beside the map on the homepage. One sentence works best."), rich("introduction", "Living here"),
  { key: "facts", label: "At a glance", kind: "list", item: "Fact", fields: [t("title", "Label"), t("text", "Text")] }];
const AREA_FIELDS: FieldDef[] = [
  rich("introduction", "Introduction"), rich("lifestyle", "Daily life"), rich("characteristics", "What homes are like"), rich("amenities", "Shops, schools and services"), rich("nearby", "Nearby places"), rich("transport", "Getting around"), rich("questions", "Questions to ask before you buy"),
  ...COMPARE.map(([k, l]) => t(`compare_${k}`, `Comparison: ${l.toLowerCase()}`, k === "landscape" ? "A few words. The Locations page puts two areas side by side." : undefined)),
  { key: "gallery", label: "Photographs", kind: "list", item: "Photograph", fields: [img("image", "Photograph")], max: 12 },
];

export const placeFields = (kind: "region" | "area") => (kind === "region" ? REGION_FIELDS : AREA_FIELDS);
/** What a page says until staff write their own text. */
export const DEFAULTS: Record<string, Record<string, Json>> = {
  spain: {
    home: {
      hero: { headline: "Find your home in Spain", image: null },
      market: { heading: "Homes for sale" },
      offer: { heading: "What we do for you", items: [
        { title: "Help choosing the area", text: "The map and our guides show what each part of the country is like to live in. If you're not sure, ask us.", link: "See the locations", href: "/areas/" },
        { title: "Homes in one place", text: "Apartments, penthouses, villas and country houses, with one filter for place, price, rooms and amenities.", link: "Search all homes", href: "/properties/" },
        { title: "The right agency", text: "When a home interests you, we introduce you to the agency responsible. It arranges the visit and handles the sale.", link: "Write to us", href: "/contact-us/" },
        { title: "Sell your property", text: "Send us your home with photographs. We look at every one, and publish it here once it has been approved.", link: "Add your property", href: "/sell/" }] },
      enquiry: { heading: "Tell us what you have in mind", text: "A few lines are enough. A person reads them and writes back.", image: null },
      contact: { heading: "Who you'll be talking to" },
    },
    contact: { main: { headline: "Write to us", intro: "Ask anything about finding a home in Spain. A person reads every message." } },
    blog: { main: { headline: "Read before you travel", intro: "Plain answers to the questions people ask before they look at their first home." } },
    areas: { main: { headline: "Where in Spain?", intro: "Touch the map to see where we have homes, then open a place to find out what living there is like." }, compare: { heading: "Compare two areas", text: "Put two areas side by side. Change either one until the choice feels obvious." } },
  },
  italy: {
    home: {
      hero: { headline: "Find your home in Italy", image: null },
      market: { heading: "Homes for sale" },
      offer: { heading: "What we do for you", items: [
        { title: "Help choosing the area", text: "The map and our guides show what each part of the country is like to live in. If you're not sure, ask us.", link: "See the locations", href: "/areas/" },
        { title: "Homes in one place", text: "Farmhouses, villas, village houses and apartments, with one filter for place, price, rooms and amenities.", link: "Search all homes", href: "/properties/" },
        { title: "The right agency", text: "When a home interests you, we introduce you to the agency responsible. It arranges the visit and handles the sale.", link: "Write to us", href: "/contact-us/" },
        { title: "Sell your property", text: "Send us your home with photographs. We look at every one, and publish it here once it has been approved.", link: "Add your property", href: "/sell/" }] },
      enquiry: { heading: "Tell us what you have in mind", text: "A few lines are enough. A person reads them and writes back.", image: null },
      contact: { heading: "Who you'll be talking to" },
    },
    contact: { main: { headline: "Write to us", intro: "Ask anything about finding a home in Italy. A person reads every message." } },
    blog: { main: { headline: "Read before you travel", intro: "Plain answers to the questions people ask before they look at their first house." } },
    areas: { main: { headline: "Where in Italy?", intro: "Touch the map to see where we have homes, then open a place to find out what living there is like." }, compare: { heading: "Compare two areas", text: "Put two areas side by side. Change either one until the choice feels obvious." } },
  },
};
export function withDefaults(slug: string, content: Json | null | undefined, site = "spain"): Json {
  const base = (DEFAULTS[site] ?? DEFAULTS.spain)[slug] ?? {};
  const out: Json = { ...base, ...(content ?? {}) };
  for (const k of Object.keys(base)) out[k] = { ...base[k], ...(content?.[k] ?? {}) };
  return out;
}

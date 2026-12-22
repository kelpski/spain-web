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
    { key: "hero", label: "Hero", fields: [t("label", "Small label"), t("headline", "Headline"), a("text", "Supporting text"), img("image", "Photograph", "At least 2400 pixels wide. Keep the lower left calm: the headline sits there.")] },
    { key: "intro", label: "Introduction", fields: [a("statement", "Main statement"), a("text", "Paragraph"), t("link", "Link text")] },
    { key: "featured", label: "Featured homes", fields: [t("label", "Small label"), t("heading", "Heading")] },
    { key: "areas", label: "Areas", fields: [t("heading", "Heading"), a("text", "Supporting text")] },
    { key: "lifestyle", label: "Lifestyle", fields: [t("heading", "Heading")] },
    { key: "how", label: "How it works", fields: [t("heading", "Heading"), list("steps", "Steps", "Step", step, 3), t("cta", "Button")] },
    { key: "enquiry", label: "Personal enquiry", fields: [t("heading", "Heading"), a("text", "Supporting text"), img("image", "Photograph")] },
    { key: "guides", label: "Guides", fields: [t("heading", "Heading"), t("cta", "Button")] },
    { key: "contact", label: "Personal contact", fields: [t("heading", "Heading")] },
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
  blog: { title: "Guides overview", path: "/blog/", groups: [{ key: "main", label: "Introduction", fields: [t("headline", "Headline"), a("intro", "Introduction")] }] },
  areas: { title: "Areas overview", path: "/areas/", groups: [{ key: "main", label: "Introduction", fields: [t("headline", "Headline"), a("intro", "Introduction")] }] },
  ...Object.fromEntries([["privacy", "Privacy policy"], ["cookies", "Cookie policy"], ["terms", "Terms and conditions"], ["company-details", "Company details"]].map(([slug, title]) => [slug, {
    title, path: `/${slug}/`, groups: [{ key: "main", label: "Text", fields: [{ key: "body", label: "Approved legal text", kind: "richtext" } as FieldDef] }],
  }])),
};
export const LEGAL = ["privacy", "cookies", "terms", "company-details"];

const rich = (key: string, label: string): FieldDef => ({ key, label, kind: "richtext" });
export const REGION_FIELDS: FieldDef[] = [t("headline", "Headline"), a("lead", "Short introduction"), rich("introduction", "Living here"), list("facts", "At a glance", "Fact", [t("title", "Label"), t("text", "Text")])];
export const AREA_FIELDS: FieldDef[] = [
  rich("introduction", "Introduction"), rich("lifestyle", "Lifestyle"), rich("characteristics", "What homes are like"), rich("amenities", "Local amenities"), rich("nearby", "Nearby beaches and towns"), rich("transport", "Getting around"),
  list("gallery", "Photographs", "Photograph", [img("image", "Photograph")], 12),
];

export const DEFAULTS: Record<string, Json> = {
  home: {
    hero: { label: "MALLORCA · SPAIN", headline: "Find your place in Mallorca", text: "Explore exceptional homes across Mallorca with the guidance of trusted local property professionals.", image: null },
    intro: { statement: "Homes chosen with local agencies, and one person to guide you from first question to viewing.", text: "Buying abroad raises questions that a listing can't answer. We help you work out what suits you, find homes with estate agencies who know the island, and introduce you to the right one. The agency then arranges viewings and handles the sale.", link: "Discover how we work" },
    featured: { label: "PROPERTY COLLECTION", heading: "Featured homes in Mallorca" },
    areas: { heading: "Discover Mallorca by area", text: "From lively coastal towns to peaceful countryside retreats, explore the different ways to live in Mallorca." },
    lifestyle: { heading: "Find a home that fits your lifestyle" },
    how: { heading: "A simpler way to find your home in Spain", cta: "Learn how it works", steps: [
      { title: "Tell us what you're looking for", text: "Share your preferred location, property type, budget and buying plans." },
      { title: "Discover matching homes", text: "We help identify suitable properties through our network of trusted local agencies." },
      { title: "Visit with a local expert", text: "We introduce you to the relevant agency, which arranges viewings and manages the purchase process." }] },
    enquiry: { heading: "Tell us what you're looking for", text: "Haven't found the right property yet? Share your plans with us and we'll help you explore suitable options.", image: null },
    guides: { heading: "Your guide to buying in Spain", cta: "Explore all guides" },
    contact: { heading: "Let's find your place in Spain" },
  },
  contact: { main: { headline: "Contact us", intro: "Ask us anything about buying in Mallorca. A person reads every message." } },
  blog: { main: { headline: "Your guide to buying in Spain", intro: "Plain answers to the questions international buyers ask first." } },
  areas: { main: { headline: "Where to live in Mallorca", intro: "The island changes completely within half an hour's drive. Start with the place, then look for the home." } },
};
export function withDefaults(slug: string, content: Json | null | undefined): Json {
  const base = DEFAULTS[slug] ?? {};
  const out: Json = { ...base, ...(content ?? {}) };
  for (const k of Object.keys(base)) out[k] = { ...base[k], ...(content?.[k] ?? {}) };
  return out;
}

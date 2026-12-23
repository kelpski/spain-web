import type { FieldDef, Group } from "./content-schema";
import type { Json } from "./types";

const t = (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "text", hint });
const a = (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "textarea", hint });
const rich = (key: string, label: string): FieldDef => ({ key, label, kind: "richtext" });
const img = (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "image", hint });

/** What the homepage compares, line by line. Filled in on each area. */
export const COMPARE = [["landscape", "Landscape"], ["homes", "Typical homes"], ["sea", "Distance to the sea"], ["airport", "Nearest airport"], ["winter", "Winter"], ["car", "Do you need a car?"]] as const;

export const ITALY_HOME: { title: string; path: string; groups: Group[] } = { title: "Homepage", path: "/", groups: [
  { key: "hero", label: "Opening map", fields: [t("headline", "Headline"), img("image", "Photograph", "Shown for a place that has no photograph of its own. The places themselves are set in Regions and areas.")] },
  { key: "finder", label: "Home finder", fields: [t("heading", "Heading"), a("text", "Supporting text")] },
  { key: "compare", label: "Compare two areas", fields: [t("heading", "Heading", "Leave empty to use “Choose your” and the name of the main region."), a("text", "Supporting text")] },
  { key: "how", label: "How it works", fields: [t("heading", "Heading"), { key: "steps", label: "Steps", kind: "list", item: "Step", fields: [t("title", "Title"), a("text", "Text")], max: 3 }, t("cta", "Button")] },
  { key: "enquiry", label: "Personal enquiry", fields: [t("heading", "Heading"), a("text", "Supporting text"), img("image", "Photograph")] },
  { key: "guides", label: "Guides", fields: [t("heading", "Heading"), t("cta", "Button")] },
  { key: "contact", label: "Contact person", fields: [t("heading", "Heading")] },
] };
export const ITALY_REGION_FIELDS: FieldDef[] = [t("headline", "Headline"), a("lead", "Short introduction", "Also shown beside the map on the homepage. One sentence works best."), rich("introduction", "Living here"),
  { key: "facts", label: "At a glance", kind: "list", item: "Fact", fields: [t("title", "Label"), t("text", "Text")] }];
export const ITALY_AREA_FIELDS: FieldDef[] = [
  rich("introduction", "Introduction"), rich("lifestyle", "Daily life"), rich("characteristics", "What homes are like"), rich("amenities", "Shops, schools and services"), rich("nearby", "Nearby places"), rich("transport", "Getting around"), rich("questions", "Questions to ask before you buy"),
  ...COMPARE.map(([k, l]) => t(`compare_${k}`, `Comparison: ${l.toLowerCase()}`, k === "landscape" ? "A few words. The homepage puts two areas side by side." : undefined)),
  { key: "gallery", label: "Photographs", kind: "list", item: "Photograph", fields: [img("image", "Photograph")], max: 12 },
];

export const ITALY_DEFAULTS: Record<string, Json> = {
  home: {
    hero: { headline: "Find your home in Italy", image: null },
    finder: { heading: "Start with the way you want to live", text: "Three questions. The homes below change with every answer." },
    compare: { heading: "", text: "Put two areas side by side. Change either one until the choice feels obvious." },
    how: { heading: "From first question to front door", cta: "See every step", steps: [
      { title: "Tell us how you want to live", text: "Town or country, all year or a few weeks, ready to move into or a project. You don't need to know the place yet." },
      { title: "See homes that fit", text: "We ask the agencies we work with, and tell you plainly when something doesn't suit what you told us." },
      { title: "Visit with the right agency", text: "We introduce you. The agency shows you the homes and handles the sale." }] },
    enquiry: { heading: "Tell us what you have in mind", text: "A few lines are enough. A person reads them and writes back.", image: null },
    guides: { heading: "Read before you travel", cta: "All guides" },
    contact: { heading: "Who you'll be talking to" },
  },
  contact: { main: { headline: "Write to us", intro: "Ask anything about finding a home in Italy. A person reads every message." } },
  blog: { main: { headline: "Read before you travel", intro: "Plain answers to the questions people ask before they look at their first house." } },
  areas: { main: { headline: "Where in Italy?", intro: "Touch the map to see where we have homes, then open a place to find out what living there is like." } },
};

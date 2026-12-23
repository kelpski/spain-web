import type { FieldDef, Group } from "./content-schema";
import type { Json } from "./types";

const t = (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "text", hint });
const a = (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "textarea", hint });
const rich = (key: string, label: string): FieldDef => ({ key, label, kind: "richtext" });
const img = (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "image", hint });

/** The four houses that are drawn on the homepage, and the places on each drawing that open a note. */
export const HOUSES = [
  { key: "farmhouse", name: "Farmhouse", local: "casale", type: "farmhouse", points: { roof: "The roof", walls: "The walls", outbuilding: "The outbuilding", land: "The land" } },
  { key: "villa", name: "Villa", local: "villa", type: "villa", points: { roof: "The roof", walls: "The front", outbuilding: "The annexe", land: "The garden" } },
  { key: "apartment", name: "Town apartment", local: "appartamento", type: "apartment", points: { roof: "The shared roof", walls: "The floor it is on", outbuilding: "The entrance and stairs", land: "The street" } },
  { key: "village", name: "Village house", local: "casa di paese", type: "village-house", points: { roof: "The roof", walls: "The walls", outbuilding: "The cellar", land: "Outside space" } },
] as const;
/** What the homepage compares, line by line. Filled in on each area. */
export const COMPARE = [["landscape", "Landscape"], ["homes", "Typical homes"], ["sea", "Distance to the sea"], ["airport", "Nearest airport"], ["winter", "Winter"], ["car", "Do you need a car?"]] as const;

export const ITALY_HOME: { title: string; path: string; groups: Group[] } = { title: "Homepage", path: "/", groups: [
  { key: "hero", label: "Opening map", fields: [t("headline", "Headline"), img("image", "Photograph", "Shown for a place that has no photograph of its own. The places themselves are set in Regions and areas.")] },
  { key: "finder", label: "Home finder", fields: [t("heading", "Heading"), a("text", "Supporting text")] },
  { key: "compare", label: "Compare two areas", fields: [t("heading", "Heading", "Leave empty to use “Choose your” and the name of the main region."), a("text", "Supporting text")] },
  { key: "houses", label: "What kind of house?", fields: [t("heading", "Heading"), a("text", "Supporting text"), ...HOUSES.flatMap((h) => [a(h.key, `${h.name}: in short`), ...Object.entries(h.points).map(([k, l]) => a(`${h.key}_${k}`, `${h.name}: ${l.charAt(0).toLowerCase()}${l.slice(1)}`))])] },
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
    houses: {
      heading: "What kind of house?", text: "Four kinds of home you'll meet often. Touch the drawing to see what to look at during a viewing.",
      farmhouse: "A working farm building, usually stone, with rooms that once held animals on the ground floor. Expect thick walls, small windows and land.",
      farmhouse_roof: "Clay tiles over timber beams. Ask when the roof was last taken off and relaid, and look for damp stains on the beams.",
      farmhouse_walls: "Thick stone keeps summer out, and winter damp in. Look at the foot of the walls, especially on the uphill side.",
      farmhouse_outbuilding: "Barns, pigsties and bread ovens are often sold with the house. Ask which ones are registered, and as what. That decides what they may become.",
      farmhouse_land: "Olives, vines and woodland need work every year. Ask who looks after them now, and whether that person would carry on.",
      villa: "Built to be lived in rather than worked in: taller rooms, a formal front and a garden. Some are centuries old, others from the last fifty years.",
      villa_roof: "A large, simple roof is easier to maintain than one with many corners. Ask to see the attic.",
      villa_walls: "Older villas may be protected as historic buildings. Ask early, because it affects even the colour of the shutters.",
      villa_outbuilding: "A caretaker's flat or lemon house can take guests. Check that it has its own services and permission to be lived in.",
      villa_land: "Gardens and pools need water in August. Ask where it comes from and what it costs.",
      apartment: "One floor, or part of one, in an old building. You can lock the door and leave, and walk to everything.",
      apartment_roof: "You share it. Ask for the minutes of the last owners' meetings, and whether any work has been agreed.",
      apartment_walls: "Higher floors have light and views, and stairs. Many historic buildings have no lift and may not be able to add one.",
      apartment_outbuilding: "Look at the shared entrance and stairs. They tell you how well the building is run.",
      apartment_land: "Visit at eleven at night as well as eleven in the morning. Ask whether residents can drive in and park.",
      village: "Tall and narrow, wall to wall with the neighbours, often on three or four small floors. Usually the least expensive way into a historic place.",
      village_roof: "Reaching it can mean closing the lane. Ask how the last repairs were done.",
      village_walls: "Side walls are shared, so damp and noise can be too. Meet the neighbours if you can.",
      village_outbuilding: "Many have a cellar cut into the rock. It is wonderful for wine, and worth checking for water after rain.",
      village_land: "A terrace or garden is rare inside the walls. Sometimes a plot nearby is sold separately.",
    },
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

import { en } from "./en";
/** Only what the Italian website says differently. A second language gets its own file next to this one. */
export const enItaly: typeof en = {
  ...en,
  search: { ...en.search, area: "Place", allAreas: "All places", everywhere: "All of Italy", type: "Kind of home", allTypes: "Any kind of home", noMax: "Any price", land: "Land (hectares)", lifestyle: "Setting", submit: "Show homes",
    empty: "No home matches all of that yet.", emptyNone: "No single change brings up a home. Clear the filters, or tell us what you want and we'll ask the agencies we work with.", similar: "Homes close to what you asked for" },
  property: { ...en.property, specs: "The house", features: "What it has", costs: "What it costs each year", similar: "Similar homes", enquire: "Ask about this home",
    approx: "The circle shows the neighbourhood, not the exact house. The agency shares the address when a viewing is arranged." },
  guides: { ...en.guides, related: "Read next" },
};

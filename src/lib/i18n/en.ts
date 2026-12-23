export const en = {
  skip: "Skip to content", menu: "Menu", close: "Close", enquire: "Enquire", home: "Home",
  search: {
    area: "Place", allAreas: "All places", where: "Where", allOf: (place: string) => `All of ${place}`, type: "Kind of home", allTypes: "Any kind of home", maxPrice: "Maximum price", noMax: "Any price", submit: "Show homes", showMe: "Show me", anyKind: "any kind of home", in: "in", upTo: "up to", anyPrice: "any price",
    filters: "Filters", more: "More filters", clear: "Clear all filters", sort: "Sort by", grid: "Grid", map: "Map", any: "Any", from: "From", to: "To",
    price: "Price", beds: "Bedrooms", baths: "Bathrooms", living: "Living area (m²)", land: "Land (hectares)", condition: "Condition", features: "Features", lifestyle: "Setting", region: "Region",
    show: (n: number) => (n === 1 ? "Show 1 home" : `Show ${n} homes`), results: (n: number) => (n === 1 ? "1 home" : `${n} homes`),
    empty: "No home matches all of that yet.", emptyHelp: "Removing one of these filters brings up homes:", emptyNone: "No single change brings up a home. Clear the filters, or tell us what you want and we'll ask the agencies we work with.",
    similar: "Homes close to what you asked for", tell: "Tell us what you're looking for",
  },
  property: {
    onRequest: "Price on request", featured: "Featured", reserved: "Reserved", sold: "Sold", beds: "bedrooms", bed: "bedroom", baths: "bathrooms", bath: "bathroom", nBeds: (n: number) => (n === 1 ? "1 bedroom" : `${n} bedrooms`), nBaths: (n: number) => (n === 1 ? "1 bathroom" : `${n} bathrooms`), ofLand: (x: string) => `${x} of land`,
    photos: (n: number) => `View all ${n} photos`, share: "Share", copied: "Link copied", reference: "Reference", about: "About this home", specs: "The house", features: "What it has",
    costs: "What it costs each year", media: "Plans, video and documents", location: "Location", approx: "The circle shows the neighbourhood, not the exact house. The agency shares the address when a viewing is arranged.",
    nearby: "Nearby", similar: "Similar homes", back: "Back to results", enquire: "Ask about this home",
    soldNote: "This home has been sold. These similar homes are available now.", reservedNote: "This home is reserved: a buyer has made a commitment, but the sale is not complete. You can still register your interest.",
  },
  form: {
    name: "Full name", email: "Email address", phone: "Phone number", optional: "optional", message: "Message", contactBy: "How should we contact you?", preferredArea: "Preferred area", budget: "Budget",
    timeframe: "When would you like to buy?", noPreference: "No preference", location: "Where is the property?", askingPrice: "Asking price", extra: "Anything else we should know?",
    marketing: "Email me new homes and buying guides. I can unsubscribe at any time.", privacy: "We use your details to answer this enquiry and, where needed, to introduce you to the local agency.", privacyLink: "Read our privacy policy",
    sending: "Sending…", failed: "Your message wasn't sent. Check your connection and try again.", check: "Please check the highlighted fields.",
    thanks: "Thank you, we have your enquiry", thanksText: (email: string) => `We've sent a confirmation to ${email}. A person will read your message and reply.`, another: "Send another enquiry",
  },
  areas: { homes: (n: number) => (n === 1 ? "1 home for sale" : `${n} homes for sale`) },
  guides: { read: (n: number) => `${n} min read`, updated: "Updated", contents: "In this guide", related: "Read next" },
  notFound: { title: "We can't find that page", text: "The address may have changed, or the page may have been removed." },
};
export type Dict = typeof en;

/** Fixed vocabularies shared by the website, the admin panel and the import. */
export const TYPES = { apartment: "Apartment", penthouse: "Penthouse", villa: "Villa", townhouse: "Townhouse", "country-house": "Country house / Finca", "new-development": "New development", land: "Land" } as const;
export const CONDITIONS = { new: "New", ready: "Ready to move in", updating: "Needs updating", renovation: "Full renovation" } as const;
export const STATUSES = { draft: "Draft", available: "Available", reserved: "Reserved", sold: "Sold", hidden: "Hidden" } as const;
export const SORTS = { newest: "Newest first", "price-asc": "Price, low to high", "price-desc": "Price, high to low", largest: "Largest living area" } as const;
export const STAGES = { new: "New", contacted: "Contacted", sent_to_agency: "Sent to agency", viewing: "Viewing", offer: "Offer", completed: "Completed", lost: "Lost" } as const;
export const ENQUIRY_TYPES = { property: "Property", requirements: "Requirements", seller: "Seller", contact: "General" } as const;
export const DEAL_STAGES = { introduced: "Introduced", viewing: "Viewing", offer: "Offer", reserved: "Reserved", completed: "Completed", lost: "Lost" } as const;
export const PAYMENT = { not_due: "Not due", invoiced: "Invoiced", part_paid: "Part paid", paid: "Paid", overdue: "Overdue" } as const;
export const AGENCY_STATUS = { prospect: "Prospect", active: "Active", paused: "Paused", ended: "Ended" } as const;
export const TIMEFRAMES = { "0-3": "Within 3 months", "3-6": "3 to 6 months", "6-12": "6 to 12 months", later: "More than a year", unsure: "Not sure yet" } as const;
export const BUDGETS = { "500k": "Up to €500,000", "1m": "€500,000 to €1 million", "2m": "€1 to €2 million", "4m": "€2 to €4 million", more: "Over €4 million", unsure: "Not sure yet" } as const;
export const PRICE_STEPS = [250000, 500000, 750000, 1000000, 1500000, 2000000, 3000000, 4000000, 5000000, 7500000, 10000000];
/** What the database calls a missing field → what a person calls it. */
export const ISSUE_LABELS: Record<string, string> = {
  title: "Title", region: "Region", area: "Area", type: "Property type", description: "Description", cover: "Cover photograph", agency: "Agency",
  energy: "Energy rating or exemption", permission: "Confirmed publication permission", price: "Asking price, or “Price on request”",
};

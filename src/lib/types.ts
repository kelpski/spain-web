export type SiteId = "spain" | "italy";
export type Img = { path: string; alt: string; width: number; height: number; credit?: string | null };
export type Status = "draft" | "available" | "reserved" | "sold" | "hidden";
export type Seo = { title?: string; description?: string; image?: Img | null };
export type Property = {
  id: string; site_id: SiteId; reference: string; slug: string; title: string; description: string;
  type: string | null; status: Status; is_featured: boolean; featured_order: number; is_test: boolean;
  region_id: string | null; area_id: string | null; approx_lat: number | null; approx_lng: number | null;
  price: number | null; price_on_request: boolean; currency: string;
  community_fees: number | null; property_tax: number | null; other_costs: string | null;
  bedrooms: number | null; bathrooms: number | null; living_area: number | null; terrace_area: number | null; land_area: number | null;
  parking_spaces: number | null; floor: string | null; year_built: number | null; condition: string | null;
  energy_rating: string | null; energy_exempt: boolean; nearby: { name: string; kind: string; distance: string }[];
  /** Italy only; empty on every other website. */
  olive_grove_area: number | null; vineyard_area: number | null; woodland_area: number | null; olive_trees: number | null; outbuildings: { name: string; size?: string; state?: string }[];
  water_source: string[]; access_road: string | null; unpaved_metres: number | null; heating: string[]; listed_status: string | null; listed_note: string | null; energy_index: number | null;
  seo: Seo; cover: Img | null; photo_count: number; feature_slugs: string[]; lifestyle_slugs: string[];
  published_at: string | null; sold_at: string | null; deleted_at: string | null; created_at: string; updated_at: string;
};
export type Photo = Img & { id: string; property_id: string; caption: string | null; position: number; is_cover: boolean };
export type Media = { id: string; property_id: string; kind: "floor_plan" | "video" | "tour" | "document"; title: string; path: string | null; url: string | null; is_approved: boolean; width: number | null; height: number | null };
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Json = Record<string, any>;
export type Place = {
  id: string; site_id: SiteId; slug: string; name: string; status: "draft" | "published"; hero: Img | null; content: Json; seo: Seo;
  lat: number | null; lng: number | null; sort: number; updated_at: string;
};
export type Region = Place & { istat_code?: string | null };
export type Area = Place & { region_id: string; summary: string; municipality_codes?: string[] };
export type Guide = {
  id: string; site_id: SiteId; slug: string; title: string; excerpt: string; body: string; cover: Img | null; category_id: string | null; author: string | null;
  is_featured: boolean; region_id: string | null; area_ids: string[]; status: string; requires_review: boolean; review_status: string;
  reviewed_by: string | null; reviewed_on: string | null; seo: Seo; published_at: string | null; updated_at: string;
};
export type Lifestyle = { id: string; slug: string; name: string; description: string; image: Img | null; sort: number };
export type Feature = { slug: string; name: string; is_filter: boolean; sort: number; site_ids?: string[] };
export type PhotoCredit = { path: string; width: number; height: number; alt: string; depicts: string | null; author: string; source_url: string | null; licence: string | null; licence_url: string | null };
export type Faq = { id: string; placement: string; question: string; answer: string; sort: number };
export type Settings = {
  contact: { email?: string; phone?: string; whatsapp?: string; person_name?: string; person_role?: string; person_bio?: string; person_photo?: Img | null };
  social: { accounts?: { label: string; url: string }[] };
  company: { legal_name?: string; registration?: string; vat?: string; address?: string };
  navigation: { header?: { label: string; href: string }[]; sister_url?: string; sister_label?: string };
  sharing: { title?: string; description?: string; image?: Img | null };
};
export type Page = { id: string; slug: string; title: string; kind: string; status: string; content: Json; seo: Seo; updated_at: string };

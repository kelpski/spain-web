import "server-only";
import { notFound } from "next/navigation";
import { context } from "@/lib/context";
import * as italyCards from "./italy/property-card";
import * as italy from "./italy/sections";
import * as spainCards from "./spain/property-card";
import * as spain from "./spain/sections";

/** The parts and words that differ on pages both websites build the same way. Homepages, areas and homes have their own pages per brand. */
type Sections = Pick<typeof spain, "EnquirySection" | "Faqs" | "GuideCards" | "PageHero"> & { ContactPerson: (p: Parameters<typeof spain.ContactPerson>[0]) => React.ReactNode };
const parts = ({ ContactPerson, EnquirySection, Faqs, GuideCards, PageHero }: Sections, { PropertyCard, GRID, CARD_SIZES }: { PropertyCard: typeof spainCards.PropertyCard; GRID: string; CARD_SIZES: string }) => ({ ContactPerson, EnquirySection, Faqs, GuideCards, PageHero, PropertyCard, GRID, CARD_SIZES });
const BRANDS = {
  spain: { ...parts(spain, spainCards), country: "Spain", homes: "Homes", searchText: "Apartments, penthouses, villas and country houses for sale in Barcelona, Madrid and Mallorca. Search by place, price and features.", blog: "Guides", guides: "Guides to buying property in Spain", sell: "Sell your property in Spain", sellNow: "Sell my property", submit: "Submit my property", send: "Send my requirements", talk: "Talk to us", tellText: "We'll ask our local agencies, including about homes that aren't listed here yet." },
  italy: { ...parts(italy, italyCards), country: "Italy", homes: "Homes", searchText: "Farmhouses, villas, village houses and town apartments for sale in Italy. Search by place, price, land and setting.", blog: "Blog", guides: "Guides to buying a home in Italy", sell: "Sell your home in Italy", sellNow: "Sell a home", submit: "Send my home's details", send: "Send", talk: "Who you'll be talking to", tellText: "We'll ask the agencies we work with, including about homes that aren't listed here yet." },
};
export const brand = (site: string) => BRANDS[site as keyof typeof BRANDS] ?? BRANDS.spain;
/** For pages both websites have. */
export async function anySite(params: Promise<{ site: string; lang: string }>) {
  const { site, lang } = await params;
  if (!Object.hasOwn(BRANDS, site)) notFound();
  return context(site, lang);
}

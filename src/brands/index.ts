import "server-only";
import { notFound } from "next/navigation";
import { context } from "@/lib/context";
import { CARD_SIZES, GRID, PropertyCard } from "./site/property-card";
import { ContactPerson, EnquirySection, Faqs, GuideCards, PageHero } from "./site/sections";

/** Both websites are built from the same parts. Only the country, the search description and the places differ. */
const parts = { ContactPerson, EnquirySection, Faqs, GuideCards, PageHero, PropertyCard, GRID, CARD_SIZES, homes: "Homes", blog: "Blog", send: "Send", talk: "Who you'll be talking to", tellText: "We'll ask the agencies we work with, including about homes that aren't listed here yet." };
const BRANDS = {
  spain: { ...parts, country: "Spain", searchText: "Apartments, penthouses, villas and country houses for sale in Barcelona, Madrid and Mallorca. Search by place, price and features.", guides: "Guides to buying a home in Spain" },
  italy: { ...parts, country: "Italy", searchText: "Farmhouses, villas, village houses and town apartments for sale in Italy. Search by place, price, land and setting.", guides: "Guides to buying a home in Italy" },
};
export const brand = (site: string) => BRANDS[site as keyof typeof BRANDS] ?? BRANDS.spain;
/** For pages both websites have. */
export async function anySite(params: Promise<{ site: string; lang: string }>) {
  const { site, lang } = await params;
  if (!Object.hasOwn(BRANDS, site)) notFound();
  return context(site, lang);
}

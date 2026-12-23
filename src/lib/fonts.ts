import { Hanken_Grotesk, Manrope, Ysabeau } from "next/font/google";
export const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope", display: "swap" });
/** Italy: a humanist face for headlines and place names, and a plain one for everything people read or fill in. */
export const hanken = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-hanken", display: "swap", preload: false });
export const ysabeau = Ysabeau({ subsets: ["latin", "latin-ext"], variable: "--font-ysabeau", display: "swap", preload: false });

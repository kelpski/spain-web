import { Hanken_Grotesk, Ysabeau } from "next/font/google";
/** One pair for both websites: Ysabeau for headings and place names, Hanken Grotesk for everything people read or fill in. */
const body = Hanken_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-body", display: "swap" });
const display = Ysabeau({ subsets: ["latin", "latin-ext"], variable: "--font-display", display: "swap" });
export const fonts = `${body.variable} ${display.variable}`;

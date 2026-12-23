import { english } from "./i18n/say";
/** Spanish leaves four-digit numbers ungrouped unless told otherwise. */
const numbers = (locale: string) => (locale === "en" ? "en-IE" : locale);
export const money = (n: number, currency = "EUR", locale = "en") =>
  new Intl.NumberFormat(numbers(locale), { style: "currency", currency, useGrouping: "always", maximumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2 }).format(Number(n));
export const area = (n: number, locale = "en") => `${new Intl.NumberFormat(numbers(locale), { maximumFractionDigits: 0 }).format(Number(n))} ${locale === "ru" ? "м²" : "m²"}`;
/** Country land: square metres in the database, hectares on the page. Small plots stay in square metres. */
export const hectares = (n: number, locale = "en") => (Number(n) < 5000 ? area(n, locale) : `${new Intl.NumberFormat(numbers(locale), { maximumFractionDigits: 2 }).format(Number(n) / 10000)} ${locale === "ru" ? "га" : "ha"}`);
export const date = (d: string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" }, locale = "en") =>
  new Intl.DateTimeFormat(locale === "en" ? "en-GB" : locale, { timeZone: "Europe/Madrid", ...opts }).format(new Date(d));
export const dateTime = (d: string) => date(d, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const plainText = (html: string) =>
  html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
export const clip = (s: string, n: number) => (s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…");
export const readingMinutes = (html: string) => Math.max(1, Math.round(plainText(html).split(" ").length / 220));
export const slugify = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
/** Digits only, international format, for wa.me links. */
export const waNumber = (s: string) => s.replace(/^\s*00/, "").replace(/\D/g, "");
export const waLink = (number: string, text?: string) => `https://wa.me/${waNumber(number)}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
export function propertyWhatsApp(title: string, reference: string, url: string, _ = english) {
  return `${_("Hello, I'm interested in {title}", { title })}\n(${_("Reference: {x}", { x: reference })}).\n\n${_("Could you please send me more information?")}\n\n${url}`;
}
/** Today plus or minus some days, as YYYY-MM-DD. */
export const dayFrom = (days = 0) => new Date(Date.now() + days * 864e5).toISOString().slice(0, 10);

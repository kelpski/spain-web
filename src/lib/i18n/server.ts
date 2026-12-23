import "server-only";
import { country } from "@/lib/geo/country";
import { sayer, type Say, type Words } from "./say";
import { ui } from "./words-ui";
import { pages } from "./words-pages";
import { content } from "./words-content";
import { spain, spainUi } from "./words-spain";

const ORDER = ["ru", "fr", "es"], column = (table: Record<string, string[]>, lang: string): Words => { const i = ORDER.indexOf(lang); return i < 0 ? {} : Object.fromEntries(Object.entries(table).map(([k, v]) => [k, v[i]])); };
/** What the browser needs: the texts of buttons, forms and the filter. */
export function uiWords(lang: string, site: string) {
  return (ofBrowser[`${lang} ${site}`] ??= site === "spain" ? Object.fromEntries(Object.entries({ ...column(ui, lang), ...column(spainUi, lang) }).filter(([k]) => !ITALY.has(k))) : column(ui, lang));
}
/** Places only the Italian map shows. */
const ITALY = new Set(["Map of Italy", "Back to all of Italy", ...Object.values(country("italy").names)]);
/** Every text of a language. */
export const wordsFor = (lang: string): Words => (all[lang] ??= { ...column(content, lang), ...column(pages, lang), ...column(spain, lang), ...column(ui, lang), ...column(spainUi, lang) });
const all: Record<string, Words> = {}, ofBrowser: Record<string, Words> = {}, made: Record<string, Say> = {};
/** Every text, for pages and emails, which are put together on the server. */
export const say = (lang: string): Say => (made[lang] ??= sayer(lang, wordsFor(lang)));

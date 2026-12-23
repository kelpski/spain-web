import "server-only";
import { sayer, type Say, type Words } from "./say";
import { ui } from "./words-ui";
import { pages } from "./words-pages";
import { content } from "./words-content";

const ORDER = ["ru", "fr", "es"], column = (table: Record<string, string[]>, lang: string): Words => { const i = ORDER.indexOf(lang); return i < 0 ? {} : Object.fromEntries(Object.entries(table).map(([k, v]) => [k, v[i]])); };
/** What the browser needs: the texts of buttons, forms and the filter. */
export const uiWords = (lang: string) => column(ui, lang);
/** Every text of a language. */
export const wordsFor = (lang: string): Words => (all[lang] ??= { ...column(content, lang), ...column(pages, lang), ...column(ui, lang) });
const all: Record<string, Words> = {}, made: Record<string, Say> = {};
/** Every text, for pages and emails, which are put together on the server. */
export const say = (lang: string): Say => (made[lang] ??= sayer(lang, wordsFor(lang)));

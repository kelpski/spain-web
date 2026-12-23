import { en } from "./en";
import { enItaly } from "./en-italy";
export type Dict = typeof en;
/** Add a language by adding its dictionary here and its code to sites.published_locales; until then its URLs do not exist. */
const dictionaries: Record<string, Dict> = { en };
export const hasDictionary = (lang: string) => lang in dictionaries;
/** Words that differ between the websites. Keyed by website, then language. */
const perSite: Record<string, Record<string, Dict>> = { italy: { en: enItaly } };
export const dict = (lang: string, site = "spain"): Dict => perSite[site]?.[lang] ?? dictionaries[lang] ?? en;

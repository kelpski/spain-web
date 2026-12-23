import { en } from "./en";
import { enItaly } from "./en-italy";
import { esItaly } from "./es-italy";
import { frItaly } from "./fr-italy";
import { ruItaly } from "./ru-italy";
export type Dict = typeof en;
/** Add a language by adding its dictionary here (or below, for one website) and its code to sites.published_locales; until then its URLs do not exist. */
const dictionaries: Record<string, Dict> = { en };
/** Words that differ between the websites. Keyed by website, then language. */
const perSite: Record<string, Record<string, Dict>> = { italy: { en: enItaly, ru: ruItaly, fr: frItaly, es: esItaly } };
export const hasDictionary = (lang: string, site: string) => lang in dictionaries || lang in (perSite[site] ?? {});
export const dict = (lang: string, site = "spain"): Dict => perSite[site]?.[lang] ?? dictionaries[lang] ?? en;

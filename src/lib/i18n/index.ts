import { en } from "./en";
export type Dict = typeof en;
/** Add a language by adding its dictionary here and its code to sites.published_locales; until then its URLs do not exist. */
const dictionaries: Record<string, Dict> = { en };
export const hasDictionary = (lang: string) => lang in dictionaries;
export const dict = (lang: string): Dict => dictionaries[lang] ?? en;

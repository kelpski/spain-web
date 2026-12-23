import { en, type Dict as Base } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { ru } from "./ru";
export type Dict = Base & { search: { everywhere: string } };
/** Add a language by adding its dictionary here and its code to sites.published_locales; until then its URLs do not exist. */
const dictionaries: Record<string, Base> = { en, es, fr, ru };
/** The one thing the search says differently on each website. */
const EVERYWHERE: Record<string, Record<string, string>> = {
  spain: { en: "All of Spain", es: "Toda España", fr: "Toute l’Espagne", ru: "Вся Испания" },
  italy: { en: "All of Italy", es: "Toda Italia", fr: "Toute l’Italie", ru: "Вся Италия" },
};
export const hasDictionary = (lang: string) => Object.hasOwn(dictionaries, lang);
const made: Record<string, Dict> = {};
export function dict(lang: string, site = "spain"): Dict {
  const base = dictionaries[lang] ?? en;
  return (made[`${site}/${lang}`] ??= { ...base, search: { ...base.search, everywhere: (EVERYWHERE[site] ?? EVERYWHERE.spain)[lang] ?? EVERYWHERE.spain.en } });
}

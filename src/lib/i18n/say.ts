/** Interface texts are written in English in the code and looked up by that English text. A text without a translation stays English. */
export type Words = Record<string, string>;
type Vars = Record<string, string | number>;
/** `_("Up to {price}", { price })` for a sentence, `_.n("{n} home|{n} homes", 3)` when a number decides the form. */
export type Say = ((text: string, vars?: Vars) => string) & { n: (forms: string, n: number, vars?: Vars) => string; lang: string };

const fill = (s: string, vars?: Vars) => (vars ? s.replace(/\{(\w+)\}/g, (m, k) => String(vars[k] ?? m)) : s);
/** Russian has three forms (one, few, many); the other languages have two. */
const pick = (forms: string, n: number, lang: string) => {
  const list = forms.split("|"), rule = new Intl.PluralRules(lang).select(n);
  return (list.length > 2 ? { one: list[0], few: list[1] }[rule as string] : rule === "one" ? list[0] : undefined) ?? list[list.length - 1];
};
export function sayer(lang = "en", words: Words = {}): Say {
  const _ = ((text, vars) => fill(words[text] ?? text, vars)) as Say;
  _.n = (forms, n, vars) => fill(words[forms] ? pick(words[forms], n, lang) : pick(forms, n, "en"), { n, ...vars });
  _.lang = lang;
  return _;
}
export const english = sayer();
/** The name each language has for itself, for the switch in the header. */
export const LANGUAGES: Record<string, string> = { en: "English", es: "Español", fr: "Français", ru: "Русский" };

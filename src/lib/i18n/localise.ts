import type { Json } from "../types";
import type { Words } from "./say";
/**
 * Content is translated sentence by sentence: a translation belongs to an English text, not to a place in a form.
 * When the English changes, that one sentence is shown in English until it is translated again, so a page never says something out of date.
 */
export const ENTITIES: Record<string, { label: string; title: string; columns: string[] }> = {
  pages: { label: "Pages", title: "title", columns: ["content", "seo"] },
  regions: { label: "Regions", title: "name", columns: ["name", "content", "hero", "seo"] },
  areas: { label: "Areas", title: "name", columns: ["name", "summary", "content", "hero", "seo"] },
  guides: { label: "Guides", title: "title", columns: ["title", "excerpt", "body", "cover", "seo"] },
  faqs: { label: "Questions", title: "question", columns: ["question", "answer"] },
  lifestyles: { label: "Settings of a home", title: "name", columns: ["name", "description", "image"] },
  guide_categories: { label: "Guide categories", title: "name", columns: ["name"] },
  properties: { label: "Homes", title: "title", columns: ["title", "description", "cover", "nearby", "outbuildings", "listed_note", "other_costs", "floor", "seo"] },
};
const NOT_TEXT = new Set(["path", "credit", "url", "href", "slug", "id", "state", "size", "width", "height"]);
/** The innermost paragraphs, headings and list items of formatted text. */
const BLOCK = /(<(p|h2|h3|li)(?:\s[^>]*)?>)((?:(?!<\/?(?:p|h2|h3|li|ul|ol|blockquote)\b)[\s\S])*)(<\/\2>)/g;
const formatted = (s: string) => /<(p|h2|h3|ul|ol)\b/.test(s);
const words = (s: string) => /\p{L}{2,}/u.test(s) && !/^\d+([.,]\d+)?\s?(km|m|min)$/.test(s);

/** Every separate text in a value, in reading order. */
export function textsOf(value: unknown, into: string[] = []): string[] {
  const add = (s: string) => { const x = s.trim(); if (words(x) && !into.includes(x)) into.push(x); };
  if (typeof value === "string") { if (formatted(value)) for (const m of value.matchAll(BLOCK)) add(m[3]); else add(value); }
  else if (Array.isArray(value)) value.forEach((v) => textsOf(v, into));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) if (!NOT_TEXT.has(k)) textsOf(v, into);
  return into;
}
export const textsOfRow = (entity: string, row: Json) => ENTITIES[entity].columns.reduce<string[]>((l, c) => textsOf(row[c], l), []);

/** The same value with every text that has a translation replaced. */
export function localise<T>(value: T, words: Words): T {
  const one = (s: string) => words[s.trim()] || s;
  if (typeof value === "string") return (formatted(value) ? value.replace(BLOCK, (_, a, _tag, text, z) => a + one(text) + z) : one(value)) as T;
  if (Array.isArray(value)) return value.map((v) => localise(v, words)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, k === "credit" && typeof v === "string" ? v.replace(/^Photo:/, words["Photo:"] || "$&") : NOT_TEXT.has(k) ? v : localise(v, words)])) as T;
  return value;
}

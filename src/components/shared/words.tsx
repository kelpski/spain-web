"use client";
import { createContext, useContext, useMemo, type ReactNode } from "react";
import { english, sayer, type Say, type Words } from "@/lib/i18n/say";

const Context = createContext<Say>(english);
/** Gives the interactive parts of a page their texts. Only the language being read is sent to the browser. */
export function WordsProvider({ lang, words, children }: { lang: string; words: Words; children: ReactNode }) {
  return <Context value={useMemo(() => sayer(lang, words), [lang, words])}>{children}</Context>;
}
export const useSay = () => useContext(Context);
/** A menu whose name is read aloud in the language of the page. */
export function LabelledNav({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  return <nav aria-label={useSay()(label)} className={className}>{children}</nav>;
}

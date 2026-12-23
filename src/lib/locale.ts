import "server-only";
import { cache } from "react";
/** The language of the page being built. `context()` sets it first, so that reading content needs no language passed along everywhere. */
const current = cache(() => ({ lang: "en" }));
export const setLocale = (lang: string) => { current().lang = lang; };
export const locale = () => current().lang;

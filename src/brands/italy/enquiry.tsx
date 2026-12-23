"use client";
import { useContext, useState } from "react";
import { EnquiryForm } from "@/components/shared/enquiry-form";
import { ChoiceContext } from "./choice";

const bucket = (max: number) => (!max ? "" : max <= 500000 ? "500k" : max <= 1e6 ? "1m" : max <= 2e6 ? "2m" : max <= 4e6 ? "4m" : "more");
/** Starts with what the visitor chose above. Once they begin to type, nothing they wrote is ever replaced. */
export function Enquiry({ lang, areas, region, privacyHref }: { lang: string; areas: { slug: string; name: string }[]; region?: string; privacyHref: string | null }) {
  const c = useContext(ChoiceContext)?.choice, [held, setHeld] = useState<Record<string, string> | null>(null);
  const now = { area: c?.area ?? "", property_type: c?.type ?? "", budget: bucket(Number(c?.max)) }, defaults = held ?? now;
  return <div onFocusCapture={() => setHeld((h) => h ?? now)}><EnquiryForm key={Object.values(defaults).join()} site="italy" type="requirements" lang={lang} cta="Send" areas={areas} region={c?.region || region} privacyHref={privacyHref} defaults={defaults} /></div>;
}

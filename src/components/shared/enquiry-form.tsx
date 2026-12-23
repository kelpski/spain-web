"use client";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { useSay } from "./words";
import { Turnstile } from "./turnstile";
import { TURNSTILE_SITE_KEY } from "@/lib/env";
import { formsFor, type FormType } from "@/lib/enquiry";
import { dict } from "@/lib/i18n";
import type { Say } from "@/lib/i18n/say";
import { BUDGETS, TIMEFRAMES, vocabulary } from "@/lib/options";
import { attribution, track } from "@/lib/track";

type Values = Record<string, string>;
const options = (o: Record<string, string>, _: Say) => Object.entries(o).map(([v, l]) => <option key={v} value={v}>{_(l)}</option>);

export function EnquiryForm({ type, lang, cta, propertyId, region, areas = [], defaults = {}, privacyHref, compact, site = "spain" }: {
  type: FormType; lang: string; cta: string; propertyId?: string; region?: string; areas?: { slug: string; name: string }[]; defaults?: Values; privacyHref: string | null; compact?: boolean; site?: string;
}) {
  const _ = useSay(), t = dict(lang, site).form, { types } = vocabulary(site);
  const [state, setState] = useState<"idle" | "sent">("idle");
  const [problem, setProblem] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [started, setStarted] = useState(false);
  const [round, setRound] = useState(0);
  const [marketing, setMarketing] = useState(false);
  const token = useRef("");
  const key = useRef("");
  const trap = useRef<HTMLInputElement>(null);
  const thanks = useRef<HTMLHeadingElement>(null);
  const onToken = useCallback((v: string) => { token.current = v; }, []);
  const { register, handleSubmit, watch, setError, setFocus, reset, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(formsFor(site)[type] as never) as unknown as Resolver<Values>, defaultValues: { preferred_contact: "email", ...defaults }, shouldFocusError: true,
  });
  const by = watch("preferred_contact");
  const err = (k: string) => errors[k]?.message ? _(errors[k]!.message as string) : undefined;
  useEffect(() => { if (state === "sent") thanks.current?.focus(); }, [state]);

  const submit = handleSubmit(async (values) => {
    setProblem("");
    key.current ||= crypto.randomUUID(); // the same key on every retry means one enquiry, however often the button is pressed
    if (TURNSTILE_SITE_KEY) for (let i = 0; i < 40 && !token.current; i++) await new Promise((r) => setTimeout(r, 200));
    try {
      const res = await fetch("/api/enquiries/", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, fields: values, property_id: propertyId, region, marketing_consent: marketing, idempotency_key: key.current, turnstile: token.current, website: trap.current?.value ?? "", attribution: attribution() }),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) { setSentTo(values.email); setState("sent"); key.current = ""; track("Enquiry sent", { type }); reset({ preferred_contact: "email", ...defaults }); setMarketing(false); return; }
      if (body.fields) { const names = Object.keys(body.fields); names.forEach((n) => setError(n, { message: body.fields[n] })); setFocus(names[0]); setProblem(t.check); }
      else setProblem(body.error ? _(body.error) : t.failed);
    } catch { setProblem(t.failed); } finally { token.current = ""; setRound((r) => r + 1); }
  }, () => setProblem(""));

  if (state === "sent")
    return (
      <div role="status" className="rounded-brand bg-pale p-6">
        <h3 ref={thanks} tabIndex={-1} className="t-sub outline-none">{t.thanks}</h3>
        <p className="mt-2 text-muted">{t.thanksText(sentTo)}</p>
        <button type="button" className="link mt-4 min-h-11" onClick={() => setState("idle")}>{t.another}</button>
      </div>
    );

  const half = compact ? "" : "sm:grid-cols-2";
  const phoneNeeded = type === "seller" || (type === "property" && by !== "email");
  return (
    <form noValidate onSubmit={submit} onFocus={() => setStarted(true)} className="space-y-4" aria-label={cta}>
      <div className={`grid gap-4 ${half}`}>
        <Field label={t.name} error={err("name")}><input className="field" autoComplete="name" {...register("name")} /></Field>
        <Field label={t.email} error={err("email")}><input className="field" type="email" inputMode="email" autoComplete="email" {...register("email")} /></Field>
      </div>
      {type === "property" && (
        <fieldset>
          <legend className="mb-1.5 text-[15px] font-semibold">{t.contactBy}</legend>
          <div className="grid grid-cols-3 gap-2">
            {(["email", "phone", "whatsapp"] as const).map((v) => (
              <label key={v} className="flex min-h-11 cursor-pointer items-center justify-center rounded-button border border-field text-[15px] transition-colors has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary">
                <input type="radio" value={v} className="sr-only" {...register("preferred_contact")} />{{ email: _("Email"), phone: _("Phone"), whatsapp: "WhatsApp" }[v]}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {type !== "contact" && (
        <Field label={t.phone} optional={phoneNeeded ? undefined : t.optional} error={err("phone")}><input className="field" type="tel" inputMode="tel" autoComplete="tel" {...register("phone")} /></Field>
      )}
      {type === "requirements" && (
        <div className={`grid gap-4 ${half}`}>
          <Field label={t.preferredArea}><select className="field" {...register("area")}><option value="">{t.noPreference}</option>{areas.map((a) => <option key={a.slug} value={a.slug}>{a.name}</option>)}</select></Field>
          <Field label={dict(lang, site).search.type}><select className="field" {...register("property_type")}><option value="">{t.noPreference}</option>{options(types, _)}</select></Field>
          <Field label={t.budget}><select className="field" {...register("budget")}><option value="">{t.noPreference}</option>{options(BUDGETS, _)}</select></Field>
          <Field label={t.timeframe}><select className="field" {...register("timeframe")}><option value="">{t.noPreference}</option>{options(TIMEFRAMES, _)}</select></Field>
        </div>
      )}
      {type === "seller" && (
        <>
          <Field label={t.location} error={err("location")}><input className="field" {...register("location")} /></Field>
          <div className={`grid gap-4 ${half}`}>
            <Field label={dict(lang, site).search.type} error={err("property_type")}><select className="field" {...register("property_type")}><option value="">{_("Choose a type")}</option>{options(types, _)}</select></Field>
            <Field label={t.askingPrice} optional={t.optional}><input className="field" inputMode="numeric" placeholder="€" {...register("asking_price")} /></Field>
          </div>
        </>
      )}
      <Field label={type === "property" || type === "contact" ? t.message : t.extra} optional={type === "property" || type === "contact" ? undefined : t.optional} error={err("message")}>
        <textarea className="field" rows={compact ? 4 : 5} {...register("message")} />
      </Field>
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden"><label>Website<input ref={trap} name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <label className="flex cursor-pointer items-start gap-3 text-[15px] text-muted"><input type="checkbox" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-primary" />{t.marketing}</label>
      <Turnstile active={started} round={round} onToken={onToken} />
      {problem && <p role="alert" className="rounded-brand border border-danger/40 bg-danger/5 px-4 py-3 text-[15px] font-semibold text-danger">{problem}</p>}
      <Button type="submit" className="w-full" disabled={isSubmitting} aria-busy={isSubmitting}>{isSubmitting ? t.sending : cta}</Button>
      <p className="text-sm text-muted">{t.privacy} {privacyHref && <Link href={privacyHref} className="underline underline-offset-2 hover:text-primary">{t.privacyLink}</Link>}</p>
    </form>
  );
}

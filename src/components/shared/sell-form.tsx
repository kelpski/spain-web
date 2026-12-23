"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { Turnstile } from "./turnstile";
import { useSay } from "./words";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { TURNSTILE_SITE_KEY } from "@/lib/env";
import { dict } from "@/lib/i18n";
import { vocabulary } from "@/lib/options";
import { MAX_PHOTOS, submissionFor } from "@/lib/submission";
import { attribution, track } from "@/lib/track";

type Shot = { key: string; blob: Blob; url: string };
/** Phone photographs are large and may carry the exact place they were taken. Drawing them again makes them small and leaves that out. */
async function prepare(file: File): Promise<Blob> {
  const image = await createImageBitmap(file, { imageOrientation: "from-image" });
  try {
    if (Math.max(image.width, image.height) < 800) throw new Error("small");
    const k = Math.min(1, 2560 / Math.max(image.width, image.height)), c = document.createElement("canvas");
    c.width = Math.round(image.width * k); c.height = Math.round(image.height * k);
    c.getContext("2d")!.drawImage(image, 0, 0, c.width, c.height);
    return await new Promise((ok, fail) => c.toBlob((b) => (b ? ok(b) : fail(new Error("unreadable"))), "image/jpeg", 0.86));
  } finally { image.close(); }
}
/** Three tries: a phone on a hillside in Tuscany loses its connection now and then. */
async function put(url: string, blob: Blob) {
  for (let i = 0; ; i++) {
    try { const r = await fetch(url, { method: "PUT", headers: { "Content-Type": "image/jpeg" }, body: blob }); if (r.ok) return; throw new Error(String(r.status)); }
    catch (e) { if (i === 2) throw e; await new Promise((r) => setTimeout(r, 800 * (i + 1))); }
  }
}

export function SellForm({ lang, site, features, privacyHref }: { lang: string; site: string; features: { slug: string; name: string }[]; privacyHref: string | null }) {
  const _ = useSay(), d = dict(lang, site), t = d.form, s = d.search, { types, conditions } = vocabulary(site);
  const [errors, setErrors] = useState<Record<string, string>>({}), [problem, setProblem] = useState(""), [shots, setShots] = useState<Shot[]>([]), [note, setNote] = useState(""), [reading, setReading] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle"), [step, setStep] = useState(""), [missed, setMissed] = useState(0), [sentTo, setSentTo] = useState(""), [started, setStarted] = useState(false), [round, setRound] = useState(0);
  const token = useRef(""), key = useRef(""), form = useRef<HTMLFormElement>(null), thanks = useRef<HTMLHeadingElement>(null), live = useRef<Shot[]>([]);
  const onToken = useCallback((v: string) => { token.current = v; }, []);
  useEffect(() => { if (state === "sent") thanks.current?.focus(); }, [state]);
  useEffect(() => { live.current = shots; }, [shots]);
  useEffect(() => () => live.current.forEach((x) => URL.revokeObjectURL(x.url)), []);

  const add = async (files: File[]) => {
    setNote(""); setReading(true);
    const room = MAX_PHOTOS - shots.length, next: Shot[] = []; let bad = 0;
    for (const f of files.slice(0, room)) { try { const blob = await prepare(f); next.push({ key: crypto.randomUUID(), blob, url: URL.createObjectURL(blob) }); } catch { bad++; } }
    setShots((l) => [...l, ...next]); setReading(false);
    setNote([bad ? _.n("{n} file could not be used. Choose JPG or PNG photographs at least 800 pixels wide.|{n} files could not be used. Choose JPG or PNG photographs at least 800 pixels wide.", bad) : "", files.length > room ? _("You can add up to {n} photographs.", { n: MAX_PHOTOS }) : ""].filter(Boolean).join(" "));
  };
  const show = (e: Record<string, string>) => { setErrors(e); setProblem(t.check); const first = form.current?.querySelector<HTMLElement>(Object.keys(e).map((k) => `[name="${k}"]`).join(",")); first?.focus(); };
  const submit = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    const f = new FormData(ev.currentTarget), trap = String(f.get("website") ?? "");
    f.delete("website");
    const fields = { ...Object.fromEntries([...f].filter(([k]) => k !== "features")), features: f.getAll("features"), allowed: f.get("allowed") === "on" }, v = submissionFor(site).safeParse(fields);
    if (!v.success) { const e: Record<string, string> = {}; for (const i of v.error.issues) e[String(i.path[0])] ??= i.message; return show(e); }
    setErrors({}); setProblem(""); setState("busy"); setStep(t.sending);
    key.current ||= crypto.randomUUID(); // the same key on every retry means one home, however often the button is pressed
    if (TURNSTILE_SITE_KEY) for (let i = 0; i < 40 && !token.current; i++) await new Promise((r) => setTimeout(r, 200));
    try {
      const r = await fetch("/api/submissions/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields, photos: shots.length, lang, idempotency_key: key.current, turnstile: token.current, website: trap, attribution: attribution() }) }), b = await r.json().catch(() => ({}));
      if (!r.ok) { setState("idle"); if (b.fields) show(b.fields); else setProblem(b.error ? _(b.error) : t.failed); return; }
      const urls = (b.uploads ?? []) as (string | null)[]; let lost = 0;
      for (const [i, x] of shots.entries()) { setStep(_("Sending photograph {i} of {n}", { i: i + 1, n: shots.length })); try { if (!urls[i]) throw new Error(); await put(urls[i], x.blob); } catch { lost++; } }
      setMissed(urls.length ? lost : 0); setSentTo(v.data.email); setState("sent"); key.current = ""; track("Home submitted");
    } catch { setProblem(t.failed); setState("idle"); } finally { token.current = ""; setRound((n) => n + 1); }
  };
  if (state === "sent") return (
    <div role="status"><h2 ref={thanks} tabIndex={-1} className="t-sub outline-none">{_("Thank you, we have your home")}</h2>
      <p className="mt-2 text-muted">{_("We've sent a confirmation to {email}. We read every home that is sent in and reply to you. Nothing is published before we have spoken.", { email: sentTo })}</p>
      {missed > 0 && <p className="mt-3 font-semibold">{_.n("{n} photograph did not arrive. Send it by replying to our email.|{n} photographs did not arrive. Send them by replying to our email.", missed)}</p>}</div>);

  const err = (k: string) => (errors[k] ? _(errors[k]) : undefined), head = "t-sub border-t border-line pt-7";
  return (
    <form ref={form} noValidate onSubmit={submit} onFocus={() => setStarted(true)} className="space-y-5" aria-label={_("Sell my property")}>
      <h2 className="t-sub">{_("The home")}</h2>
      <div className="grid grid-cols-2 gap-4">
        <Field className="max-sm:col-span-2" label={s.type} error={err("property_type")}><select className="field" name="property_type" defaultValue=""><option value="">{_("Choose a type")}</option>{Object.entries(types).map(([k, l]) => <option key={k} value={k}>{_(l)}</option>)}</select></Field>
        <Field className="max-sm:col-span-2" label={t.askingPrice} optional={t.optional} error={err("asking_price")}><input className="field" name="asking_price" inputMode="numeric" placeholder="€" /></Field>
        <Field className="col-span-2" label={t.location} hint={_("Town or village and region. The exact address stays private.")} error={err("location")}><input className="field" name="location" /></Field>
        <Field label={s.beds} optional={t.optional} error={err("bedrooms")}><input className="field" name="bedrooms" inputMode="numeric" /></Field>
        <Field label={s.baths} optional={t.optional} error={err("bathrooms")}><input className="field" name="bathrooms" inputMode="numeric" /></Field>
        <Field label={s.living} optional={t.optional} error={err("living_area")}><input className="field" name="living_area" inputMode="numeric" /></Field>
        <Field label={_("Land (m²)")} optional={t.optional} error={err("land_area")}><input className="field" name="land_area" inputMode="numeric" /></Field>
        <Field className="col-span-2" label={s.condition} optional={t.optional} error={err("condition")}><select className="field" name="condition" defaultValue=""><option value="">{_("Choose")}</option>{Object.entries(conditions).map(([k, l]) => <option key={k} value={k}>{_(l)}</option>)}</select></Field>
      </div>
      {features.length > 0 && <fieldset><legend className="mb-1 text-[15px] font-semibold">{s.features} <span className="font-normal text-muted">({t.optional})</span></legend><div className="grid grid-cols-2 gap-x-5">{features.map((x) => <label key={x.slug} className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]"><input type="checkbox" name="features" value={x.slug} className="size-5 shrink-0 accent-primary" />{_(x.name)}</label>)}</div></fieldset>}
      <Field label={_("Describe the home")} hint={_("The rooms, the land, the view, what has been restored and what still needs doing.")} error={err("description")}><textarea className="field" name="description" rows={6} /></Field>

      <h2 className={head}>{_("Photographs")}</h2>
      <div>
        {shots.length > 0 && <ul className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-4">{shots.map((x, i) => <li key={x.key} className="relative aspect-square overflow-hidden bg-pale">
          {/* eslint-disable-next-line @next/next/no-img-element -- a file on the visitor's own device */}
          <img src={x.url} alt={_("Photograph {n}", { n: i + 1 })} className="size-full object-cover" />
          <button type="button" className="absolute right-1 top-1 grid size-10 place-items-center rounded-full bg-white text-primary" aria-label={_("Remove photograph {n}", { n: i + 1 })} onClick={() => { URL.revokeObjectURL(x.url); setShots((l) => l.filter((y) => y.key !== x.key)); }}><X size={18} aria-hidden /></button></li>)}</ul>}
        {shots.length < MAX_PHOTOS && <label className="flex min-h-14 cursor-pointer items-center justify-center gap-2.5 border border-dashed border-field bg-white px-4 py-3 text-center font-semibold hover:border-primary has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"><ImagePlus size={20} strokeWidth={1.75} aria-hidden />{reading ? _("Reading the photographs…") : _("Add photographs")}<input type="file" multiple accept="image/*" className="sr-only" disabled={reading} onChange={(e) => { const l = [...(e.target.files ?? [])]; e.target.value = ""; if (l.length) void add(l); }} /></label>}
        <p className="mt-1.5 text-sm text-muted">{_("Up to {n}. The first one is shown first.", { n: MAX_PHOTOS })}</p>{note && <p role="alert" className="mt-1.5 text-sm font-semibold text-danger">{note}</p>}
      </div>

      <h2 className={head}>{_("How we reach you")}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field className="sm:col-span-2" label={t.name} error={err("name")}><input className="field" name="name" autoComplete="name" /></Field>
        <Field label={t.email} error={err("email")}><input className="field" name="email" type="email" inputMode="email" autoComplete="email" /></Field>
        <Field label={t.phone} error={err("phone")}><input className="field" name="phone" type="tel" inputMode="tel" autoComplete="tel" /></Field>
      </div>
      <div><label className="flex cursor-pointer items-start gap-3 text-[15px]"><input type="checkbox" name="allowed" aria-invalid={errors.allowed ? true : undefined} aria-describedby={errors.allowed ? "allowed-e" : undefined} className="mt-0.5 size-5 shrink-0 accent-primary" />{_("I own this home or may offer it for sale, and I may share these photographs.")}</label>{errors.allowed && <p id="allowed-e" className="mt-1.5 text-sm font-semibold text-danger">{err("allowed")}</p>}</div>
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <Turnstile active={started} round={round} onToken={onToken} />
      {problem && <p role="alert" className="border border-danger/40 bg-danger/5 px-4 py-3 text-[15px] font-semibold text-danger">{problem}</p>}
      <Button type="submit" className="w-full" disabled={state === "busy" || reading} aria-busy={state === "busy"}>{state === "busy" ? step : _("Send my home")}</Button>
      <p className="text-sm text-muted">{_("We use your details only to talk to you about this home.")} {privacyHref && <Link href={privacyHref} className="underline underline-offset-2 hover:text-primary">{t.privacyLink}</Link>}</p>
    </form>
  );
}

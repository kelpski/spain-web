"use client";
import Link from "next/link";
import { useCallback, useId, useRef, useState } from "react";
import { Turnstile } from "./turnstile";
import { useSay } from "./words";
import { Button } from "../ui/button";
import { TURNSTILE_SITE_KEY } from "@/lib/env";
import { track } from "@/lib/track";

/** Signing up only asks for a confirmation email; nobody receives anything else until they press the button in it. */
export function Newsletter({ lang, privacyHref }: { lang: string; privacyHref: string | null }) {
  const _ = useSay(), id = useId(), [state, setState] = useState<"idle" | "busy" | "sent">("idle"), [problem, setProblem] = useState(""), [started, setStarted] = useState(false), [round, setRound] = useState(0), token = useRef("");
  const onToken = useCallback((t: string) => { token.current = t; }, []);
  const send = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = new FormData(e.currentTarget), email = String(f.get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setProblem(_("Enter an email address like name@example.com")); return; }
    setProblem(""); setState("busy");
    if (TURNSTILE_SITE_KEY) for (let i = 0; i < 40 && !token.current; i++) await new Promise((r) => setTimeout(r, 200));
    try {
      const r = await fetch("/api/newsletter/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op: "subscribe", email, lang, website: f.get("website") ?? "", turnstile: token.current }) }), body = await r.json().catch(() => ({}));
      if (r.ok) { setState("sent"); track("Newsletter"); return; }
      setProblem(_(body.error ?? "That didn't work. Please try again."));
    } catch { setProblem(_("That didn't work. Please try again.")); }
    token.current = ""; setRound((n) => n + 1); setState("idle");
  };
  if (state === "sent") return <p role="status" className="text-lg font-semibold">{_("Almost done. We've sent you an email: press the button in it to confirm your address.")}</p>;
  return (
    <form noValidate onSubmit={send} onFocus={() => setStarted(true)} aria-label={_("New homes by email")}>
      <label htmlFor={id} className="mb-1.5 block text-[15px] font-semibold">{_("Email address")}</label>
      <div className="flex flex-col gap-3 sm:flex-row"><input id={id} name="email" type="email" inputMode="email" autoComplete="email" className="field flex-1 text-ink" aria-invalid={problem ? true : undefined} aria-describedby={problem ? `${id}-e` : undefined} /><Button type="submit" disabled={state === "busy"} aria-busy={state === "busy"}>{_("Sign up")}</Button></div>
      <div aria-hidden className="absolute -left-[9999px] h-0 overflow-hidden"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      <Turnstile active={started} round={round} onToken={onToken} />
      {problem && <p id={`${id}-e`} role="alert" className="mt-2 font-semibold">{problem}</p>}
      {privacyHref && <p className="mt-2 text-sm text-white/85">{_("We use your address only for this email.")} <Link href={privacyHref} className="underline underline-offset-2">{_("Privacy policy")}</Link></p>}
    </form>
  );
}

"use client";
import { useEffect, useRef } from "react";
import { TURNSTILE_SITE_KEY } from "@/lib/env";

type Api = { render: (el: HTMLElement, o: object) => string; remove: (id: string) => void };
const api = () => (window as unknown as { turnstile?: Api }).turnstile;
let loading: Promise<void> | null = null;
const load = () => (loading ??= new Promise((ok, fail) => {
  if (api()) return ok();
  const s = document.createElement("script");
  s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
  s.async = true; s.onload = () => ok(); s.onerror = () => { loading = null; fail(new Error("Turnstile did not load")); };
  document.head.append(s);
}));

/** Loads only once someone starts filling in a form. `round` changes after each attempt, because tokens work once. */
export function Turnstile({ active, round, onToken }: { active: boolean; round: number; onToken: (t: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !active) return;
    let id: string | undefined, gone = false;
    load().then(() => {
      if (gone || !box.current) return;
      id = api()!.render(box.current, { sitekey: TURNSTILE_SITE_KEY, appearance: "interaction-only", callback: onToken, "expired-callback": () => onToken("") });
    }).catch(() => {});
    return () => { gone = true; if (id) api()?.remove(id); };
  }, [active, round, onToken]);
  return <div ref={box} />;
}

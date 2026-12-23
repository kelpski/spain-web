"use client";
import Link from "next/link";
import { useState } from "react";
import { useSay } from "./words";
import { Button } from "../ui/button";

export function NewsletterAnswer({ lang, token, stop }: { lang: string; token: string; stop: boolean }) {
  const _ = useSay(), [state, setState] = useState<"idle" | "busy" | "done">("idle"), [problem, setProblem] = useState("");
  const send = async () => {
    setState("busy"); setProblem("");
    try {
      const r = await fetch("/api/newsletter/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op: stop ? "stop" : "confirm", token }) }), b = await r.json().catch(() => ({}));
      if (r.ok) return setState("done");
      setProblem(_(b.error ?? "That didn't work. Please try again."));
    } catch { setProblem(_("That didn't work. Please try again.")); }
    setState("idle");
  };
  return (
    <div className="mt-5 max-w-xl">
      {state === "done" ? <div role="status"><p className="t-body">{stop ? _("You won't get any more emails about new homes.") : _("Your address is confirmed. We'll write when homes have been added.")}</p><Button asChild className="mt-7"><Link href={`/${lang}/properties/`}>{_("See homes for sale")}</Link></Button></div>
        : <><p className="t-body text-muted">{stop ? _("Press the button to stop these emails.") : _("Press the button to confirm that you want an email when homes have been added.")}</p><Button className="mt-7" onClick={send} disabled={state === "busy"}>{stop ? _("Stop the emails") : _("Confirm my address")}</Button></>}
      {problem && <p role="alert" className="mt-4 font-semibold text-danger">{problem}</p>}
    </div>
  );
}

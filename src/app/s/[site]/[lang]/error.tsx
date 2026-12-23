"use client";
import { useSay } from "@/components/shared/words";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  const _ = useSay();
  return <div className="wrap section"><h1 className="t-page">{_("This page didn't load")}</h1><p className="t-body mt-5 max-w-xl text-muted">{_("Something went wrong on our side. Try again in a moment; if it keeps happening, email us and we'll send you what you need.")}</p><Button className="mt-8" onClick={reset}>{_("Try again")}</Button></div>;
}

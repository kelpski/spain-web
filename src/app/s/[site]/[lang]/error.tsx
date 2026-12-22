"use client";
import { Button } from "@/components/ui/button";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return <div className="wrap section"><h1 className="t-page">This page didn&apos;t load</h1><p className="t-body mt-5 max-w-xl text-muted">Something went wrong on our side. Try again in a moment; if it keeps happening, email us and we&apos;ll send you what you need.</p><Button className="mt-8" onClick={reset}>Try again</Button></div>;
}

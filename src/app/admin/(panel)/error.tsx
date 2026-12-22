"use client";
import { Button } from "@/components/ui/button";
export default function AdminError({ reset }: { reset: () => void }) { return <div className="card p-8 text-center"><h1 className="mb-2 text-xl font-bold">This page didn&apos;t load</h1><p className="mb-4 text-muted">Nothing was lost. Try again, and check your connection if it keeps happening.</p><Button size="sm" onClick={reset}>Try again</Button></div>; }

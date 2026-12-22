"use client";
import Link from "next/link";
import { SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
/** Always open on a computer. On a phone the fields stay folded so the list comes first. */
export function Filters({ children, action }: { children: ReactNode; action: string }) {
  const [open, setOpen] = useState(false), q = useSearchParams(), n = [...q].filter(([k, v]) => v && !["page", "view"].includes(k)).length;
  return <><button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="card mb-3 flex min-h-11 w-full items-center gap-2 px-4 font-semibold sm:hidden"><SlidersHorizontal size={17} aria-hidden />Search and filter{n > 0 && ` (${n})`}</button>
    <form key={q.toString()} action={action} className={cn("card mb-4 gap-2 p-3 sm:grid sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-end", open ? "grid" : "hidden")}>{children}<button className="min-h-[2.625rem] rounded-brand bg-primary px-4 font-semibold text-white hover:bg-primary-dark">Apply</button><Link href={action} className="link inline-flex min-h-[2.625rem] items-center px-2">Clear</Link></form></>;
}

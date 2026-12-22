"use client";
import { useState } from "react";
import { Button } from "../ui/button";
import { Sheet } from "../ui/dialog";
import { useAct } from "./kit";
import { createProperty } from "@/lib/admin/properties";
/** With one website chosen it creates at once; otherwise it asks which one, so nothing lands on the wrong site. */
export function NewProperty({ sites, site }: { sites: { id: string; country: string }[]; site: string | null }) {
  const { run, busy } = useAct(), [open, setOpen] = useState(false), make = (id: string) => run(() => createProperty(id));
  return <><Button size="sm" disabled={busy} onClick={() => (site ? make(site) : setOpen(true))}>Add property</Button><Sheet open={open} onOpenChange={setOpen} title="Which website is it for?"><div className="flex flex-wrap gap-2">{sites.map((s) => <Button key={s.id} variant="outline" disabled={busy} onClick={() => make(s.id)}>{s.country}</Button>)}</div></Sheet></>;
}

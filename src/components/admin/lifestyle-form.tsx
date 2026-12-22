"use client";
import { useState } from "react";
import { Button } from "../ui/button";
import { Field } from "../ui/field";
import { ImageField } from "./fields";
import { useAct } from "./kit";
import { saveLifestyle } from "@/lib/admin/content";
import type { Json } from "@/lib/types";
export function LifestyleForm({ site, value }: { site: string; value: Json }) {
  const [v, setV] = useState(value), { run, busy } = useAct(), set = (k: string, x: unknown) => setV({ ...v, [k]: x });
  return <div className="space-y-4"><div className="grid gap-4 sm:grid-cols-2"><Field label="Name"><input className="field" value={v.name} onChange={(e) => set("name", e.target.value)} /></Field><Field label="Status"><select className="field" value={v.status} onChange={(e) => set("status", e.target.value)}><option value="published">Shown</option><option value="draft">Hidden</option></select></Field></div><Field label="Description"><input className="field" value={v.description} onChange={(e) => set("description", e.target.value)} /></Field><ImageField label="Photograph" site={site} value={v.image} onChange={(x) => set("image", x)} /><Button size="sm" disabled={busy} onClick={() => run(() => saveLifestyle(site, v.id, v))}>Save</Button></div>;
}

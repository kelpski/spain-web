"use client";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Sheet } from "../ui/dialog";
import { Field } from "../ui/field";
import { useAct, useLeaveGuard } from "./kit";
import type { Result } from "@/lib/admin/result";
import type { Json } from "@/lib/types";

export type F = { k: string; label: string; type?: "text" | "textarea" | "select" | "date" | "number" | "check" | "email" | "tel" | "url" | "multi" | "time"; options?: [string, string][]; hint?: string; wide?: boolean; empty?: string; required?: boolean };
type Props = { fields: F[]; value?: Json; action: (v: Json) => Promise<Result<{ id?: string }>>; submit?: string; to?: string; done?: () => void; children?: (v: Json) => ReactNode; guard?: boolean };
/** One form for every simple record: labels, errors, unsaved-changes warning and saving work the same everywhere. */
export function RecordForm({ fields, value = {}, action, submit = "Save", to, done, children, guard = true }: Props) {
  const [v, setV] = useState<Json>(value), [errors, setErrors] = useState<Record<string, string>>({}), [dirty, setDirty] = useState(false), { run, busy } = useAct(), router = useRouter();
  useLeaveGuard(guard && dirty);
  const set = (k: string, x: unknown) => { setV((o) => ({ ...o, [k]: x })); setDirty(true); };
  return (
    <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); const miss = Object.fromEntries(fields.filter((f) => f.required && !String(v[f.k] ?? "").trim()).map((f) => [f.k, "Fill this in"])); setErrors(miss); if (Object.keys(miss).length) return; run(async () => { const r = await action(v); if (!r.ok) setErrors(r.fields ?? {}); return r; }, (r) => { setDirty(false); done?.(); if (to) router.push(to.replace(":id", r.id ?? "")); }); }}>
      {fields.map((f) => f.type === "check" ? <label key={f.k} className="flex min-h-10 items-start gap-3 sm:col-span-2"><input type="checkbox" className="mt-0.5 size-5 shrink-0 accent-primary" checked={!!v[f.k]} onChange={(e) => set(f.k, e.target.checked)} />{f.label}</label>
        : f.type === "multi" ? <fieldset key={f.k} className="sm:col-span-2"><legend className="mb-1.5 text-[15px] font-semibold">{f.label}</legend><div className="flex flex-wrap gap-x-5">{f.options?.map(([a, b]) => <label key={a} className="flex min-h-10 items-center gap-2"><input type="checkbox" className="size-5 accent-primary" checked={(v[f.k] ?? []).includes(a)} onChange={(e) => set(f.k, e.target.checked ? [...(v[f.k] ?? []), a] : v[f.k].filter((x: string) => x !== a))} />{b}</label>)}</div></fieldset>
          : <Field key={f.k} label={f.label} hint={f.hint} error={errors[f.k]} className={f.wide || f.type === "textarea" ? "sm:col-span-2" : ""}>
            {f.type === "textarea" ? <textarea className="field" rows={4} value={v[f.k] ?? ""} onChange={(e) => set(f.k, e.target.value)} /> : f.type === "select" ? <select className="field" value={v[f.k] ?? ""} onChange={(e) => set(f.k, e.target.value)}>{f.empty !== undefined && <option value="">{f.empty}</option>}{f.options?.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>
              : <input className="field" type={f.type === "number" ? "text" : f.type === "time" ? "datetime-local" : (f.type ?? "text")} inputMode={f.type === "number" ? "decimal" : undefined} value={v[f.k] ?? ""} onChange={(e) => set(f.k, e.target.value)} />}</Field>)}
      {children && <div className="sm:col-span-2">{children(v)}</div>}
      <div className="sm:col-span-2"><Button size="sm" type="submit" disabled={busy}>{busy ? "Saving…" : submit}</Button></div>
    </form>
  );
}
/** The same form in a dialog. */
export function FormDialog({ title, button, variant = "primary", size = "sm", ...p }: Omit<Props, "done" | "children"> & { title: string; button: ReactNode; variant?: "primary" | "subtle" | "outline" | "ghost"; size?: "sm" | "xs" }) {
  const [open, setOpen] = useState(false);
  return <><Button size={size} variant={variant} onClick={() => setOpen(true)}>{button}</Button><Sheet open={open} onOpenChange={setOpen} title={title}><RecordForm {...p} guard={false} done={() => setOpen(false)} /></Sheet></>;
}

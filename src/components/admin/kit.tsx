"use client";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, useTransition, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Sheet } from "../ui/dialog";
import type { Result } from "@/lib/admin/result";

type Toast = { text: string; bad?: boolean; id: number };
const Ctx = createContext<(text: string, bad?: boolean) => void>(() => {});
export const useToast = () => useContext(Ctx);
export function Toasts({ children }: { children: ReactNode }) {
  const [list, setList] = useState<Toast[]>([]);
  const add = useCallback((text: string, bad?: boolean) => { const id = Date.now() + Math.random(); setList((l) => [...l.slice(-2), { text, bad, id }]); setTimeout(() => setList((l) => l.filter((t) => t.id !== id)), bad ? 9000 : 4000); }, []);
  return <Ctx.Provider value={add}>{children}<div aria-live="polite" className="fixed inset-x-4 bottom-4 z-[60] mx-auto flex max-w-md flex-col gap-2 pointer-events-none">{list.map((t) => <p key={t.id} role={t.bad ? "alert" : undefined} className={`fade-in pointer-events-auto rounded-brand px-4 py-3 font-semibold text-white ${t.bad ? "bg-danger" : "bg-ink"}`}>{t.text}</p>)}</div></Ctx.Provider>;
}
/** Runs a server action, reports the outcome and refreshes what is on screen. */
export function useAct() {
  const toast = useToast(), router = useRouter(), [busy, start] = useTransition();
  const run = useCallback(<T extends object>(job: () => Promise<Result<T>>, done?: string | ((r: Extract<Result<T>, { ok: true }>) => void)) => start(async () => {
    try {
      const r = await job();
      if (!r.ok) return toast(r.error, true);
      if (typeof done === "string") toast(done); else { if (r.message) toast(r.message); done?.(r as Extract<Result<T>, { ok: true }>); }
      router.refresh(); // most actions already return the updated page; this covers the rest
    } catch (e) { if ((e as { digest?: string }).digest?.startsWith("NEXT_")) throw e; toast("No connection to the server. Nothing was changed.", true); }
  }), [router, toast]);
  return { run, busy };
}
export function Confirm({ title, text, action, children, onConfirm, danger = true }: { title: string; text: ReactNode; action: string; children: (open: () => void) => ReactNode; onConfirm: () => void; danger?: boolean }) {
  const [open, setOpen] = useState(false);
  return <>{children(() => setOpen(true))}<Sheet open={open} onOpenChange={setOpen} title={title} footer={<div className="flex justify-end gap-2"><Button size="sm" variant="subtle" onClick={() => setOpen(false)}>Cancel</Button><Button size="sm" variant={danger ? "danger" : "primary"} onClick={() => { setOpen(false); onConfirm(); }}>{action}</Button></div>}><div className="text-muted">{text}</div></Sheet></>;
}
/** Warns before leaving a page with unsaved text. */
export function useLeaveGuard(dirty: boolean) {
  useEffect(() => {
    if (!dirty) return;
    const stop = (e: BeforeUnloadEvent) => e.preventDefault();
    const click = (e: MouseEvent) => { const a = (e.target as HTMLElement).closest?.("a[href]") as HTMLAnchorElement | null; if (a && !a.target && a.origin === location.origin && a.pathname !== location.pathname && !confirm("You have unsaved changes. Leave this page?")) { e.preventDefault(); e.stopPropagation(); } };
    window.addEventListener("beforeunload", stop); document.addEventListener("click", click, true);
    return () => { window.removeEventListener("beforeunload", stop); document.removeEventListener("click", click, true); };
  }, [dirty]);
}

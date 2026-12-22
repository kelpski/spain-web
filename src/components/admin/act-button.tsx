"use client";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Confirm, useAct } from "./kit";
import type { Result } from "@/lib/admin/result";
/** A button that runs one action, with a question first when it matters. */
export function ActButton({ action, children, confirm, variant = "subtle", size = "xs", to }: { action: () => Promise<Result>; children: ReactNode; confirm?: { title: string; text: string; action: string }; variant?: "primary" | "subtle" | "danger" | "outline" | "ghost"; size?: "xs" | "sm"; to?: string }) {
  const { run, busy } = useAct(), router = useRouter(), go = () => run(action, () => { if (to) router.push(to); });
  const b = (on: () => void) => <Button size={size} variant={variant} disabled={busy} onClick={on}>{children}</Button>;
  return confirm ? <Confirm {...confirm} danger={variant === "danger"} onConfirm={go}>{b}</Confirm> : b(go);
}

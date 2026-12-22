"use client";
import { Dialog as D } from "radix-ui";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useReturnFocus } from "./return-focus";
import { cn } from "@/lib/cn";

/** Bottom sheet on phones, centred or side panel on larger screens. */
export function Sheet({ open, onOpenChange, title, children, footer, side = "center", closeLabel = "Close" }: {
  open: boolean; onOpenChange: (o: boolean) => void; title: string; children: ReactNode; footer?: ReactNode; side?: "center" | "right"; closeLabel?: string;
}) {
  const focus = useReturnFocus();
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="fade-in fixed inset-0 z-50 bg-ink/45" />
        <D.Content {...focus} aria-describedby={undefined} className={cn("sheet-in fixed z-50 flex flex-col bg-white outline-none", "inset-x-0 bottom-0 max-h-[92dvh] rounded-t-brand",
          side === "right" ? "md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[30rem] md:rounded-none" : "md:inset-0 md:m-auto md:h-fit md:max-h-[86dvh] md:max-w-xl md:rounded-brand")}>
          <div className="flex items-center justify-between border-b border-line py-3 pl-5 pr-3">
            <D.Title className="text-lg font-bold">{title}</D.Title>
            <D.Close className="grid size-11 place-items-center rounded-brand hover:bg-pale" aria-label={closeLabel}><X size={20} strokeWidth={1.75} /></D.Close>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain p-5">{children}</div>
          {footer && <div className="border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}

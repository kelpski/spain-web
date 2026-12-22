"use client";
import { useCallback, useRef } from "react";
/** Dialogs opened from code have no trigger to go back to, so the control that opened them is remembered here. */
export function useReturnFocus() {
  const from = useRef<HTMLElement | null>(null);
  const onOpenAutoFocus = useCallback(() => { from.current = document.activeElement as HTMLElement | null; }, []);
  const onCloseAutoFocus = useCallback((e: Event) => { if (from.current?.isConnected) { e.preventDefault(); from.current.focus(); } }, []);
  return { onOpenAutoFocus, onCloseAutoFocus };
}

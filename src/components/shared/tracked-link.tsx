"use client";
import type { ComponentProps } from "react";
import { track } from "@/lib/track";
export function TrackedLink({ event, detail, onClick, ...p }: ComponentProps<"a"> & { event: string; detail?: Record<string, string> }) {
  return <a {...p} onClick={(e) => { track(event, detail); onClick?.(e); }} />;
}

import { cn } from "@/lib/cn";
/** Two lines: a quiet introduction, then the country. */
export function Logo({ className, small }: { className?: string; small?: boolean }) {
  return <span className={cn("it-head block font-semibold tracking-normal", small ? "text-[.875rem]/[1]" : "text-[1.0625rem]/[1]", className)}>Buy Property in <span className={cn("block tracking-[-0.02em]", small ? "text-[1.75rem]/[.9]" : "text-[2.25rem]/[.9]")}>Italy</span></span>;
}

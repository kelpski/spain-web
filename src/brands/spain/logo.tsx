import { cn } from "@/lib/cn";
/** Two-line wordmark shared with the sister website: a small first line, then the country. */
export function Logo({ compact, className }: { compact?: boolean; className?: string }) {
  return <span className={cn("font-head block whitespace-nowrap", compact ? "text-[.875rem]" : "text-[1.0625rem]", className)}><span className="block leading-[.95]">Buy Property in </span><span className="block text-[2.05em] leading-[.86] tracking-[-0.02em]">Spain</span></span>;
}

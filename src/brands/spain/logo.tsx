import { cn } from "@/lib/cn";
/** Typographic wordmark: the place carries the weight. The compact version stacks for narrow headers. */
export function Logo({ compact, className }: { compact?: boolean; className?: string }) {
  return compact ? (
    <span className={cn("block text-[1.0625rem] leading-[1.05] tracking-[-0.03em]", className)}><span className="block font-medium">Buy Property </span><span className="block font-extrabold">in Spain</span></span>
  ) : (
    <span className={cn("whitespace-nowrap text-[1.375rem] tracking-[-0.035em]", className)}><span className="font-medium">Buy Property</span> <span className="font-extrabold">in Spain</span></span>
  );
}

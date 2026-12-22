import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const button = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-brand font-semibold transition-colors duration-200 disabled:opacity-55 aria-busy:opacity-70",
  {
    variants: {
      variant: {
        primary: "bg-primary text-white hover:bg-primary-dark",
        outline: "border border-primary/40 text-primary hover:border-primary hover:bg-pale",
        light: "bg-white text-primary hover:bg-pale",
        ghost: "text-primary hover:bg-pale",
        subtle: "border border-line bg-white text-ink hover:border-muted",
        danger: "border border-danger/40 text-danger hover:bg-danger hover:text-white",
      },
      size: { md: "min-h-12 px-6 text-base", sm: "min-h-10 px-4 text-[15px]", icon: "size-11", xs: "min-h-8 px-3 text-sm" },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);
type Props = ComponentProps<"button"> & VariantProps<typeof button> & { asChild?: boolean };
export function Button({ className, variant, size, asChild, type, ...props }: Props) {
  const C = asChild ? Slot.Root : "button";
  return <C className={cn(button({ variant, size }), className)} {...(asChild ? {} : { type: type ?? "button" })} {...props} />;
}

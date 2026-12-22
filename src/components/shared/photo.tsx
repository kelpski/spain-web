import Image from "next/image";
import { cn } from "@/lib/cn";
import { mediaUrl } from "@/lib/env";
import type { Img } from "@/lib/types";

/** Fills its (sized) parent. Pass an empty alt when the text beside it already says the same thing. */
export function Photo({ img, sizes, priority, className, alt, position }: { img: Img | null | undefined; sizes: string; priority?: boolean; className?: string; alt?: string; position?: string }) {
  if (!img?.path) return <div className={cn("absolute inset-0 bg-pale", className)} aria-hidden />;
  return (
    <Image src={mediaUrl(img.path)} alt={alt ?? img.alt ?? ""} fill sizes={sizes} quality={75} {...(priority ? { preload: true, fetchPriority: "high" as const } : { className: undefined })}
      className={cn("object-cover", !priority && "fade-in", className)} style={position ? { objectPosition: position } : undefined} />
  );
}

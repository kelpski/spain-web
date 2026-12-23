import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { LabelledNav } from "./words";
import { cleanHtml } from "@/lib/sanitize";

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
export function Prose({ html, className }: { html: string; className?: string }) {
  return <div className={`prose-site ${className ?? ""}`} dangerouslySetInnerHTML={{ __html: cleanHtml(html) }} />;
}
export function Breadcrumbs({ items, origin }: { items: { name: string; href: string }[]; origin: string }) {
  return (
    <LabelledNav label="Breadcrumb" className="text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {items.map((c, i) => (
          <li key={c.href} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={14} aria-hidden />}
            {i === items.length - 1 ? <span aria-current="page" className="text-ink">{c.name}</span> : <Link href={c.href} className="py-1 hover:text-primary hover:underline">{c.name}</Link>}
          </li>
        ))}
      </ol>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: origin + c.href })) }} />
    </LabelledNav>
  );
}
export function Credit({ text, top, className }: { text?: string | null; top?: boolean; className?: string }) {
  return text ? <span className={`absolute ${top ? "top-2" : "bottom-2"} right-3 z-10 text-xs text-white/85 [text-shadow:0_1px_3px_rgb(0_0_0/.7)] ${className ?? ""}`}>{text}</span> : null;
}

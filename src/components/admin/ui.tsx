import Link from "next/link";
import type { ReactNode } from "react";
export { Filters } from "./filters";
import { cn } from "@/lib/cn";
export function Head({ title, back, children, note }: { title: ReactNode; back?: { href: string; label: string }; children?: ReactNode; note?: ReactNode }) {
  return <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3"><div className="min-w-0">{back && <Link href={back.href} className="link mb-1 inline-flex min-h-9 items-center text-sm">{back.label}</Link>}<h1 className="text-2xl font-bold tracking-tight">{title}</h1>{note && <p className="mt-1 text-muted">{note}</p>}</div><div className="flex flex-wrap items-center gap-2">{children}</div></div>;
}
const tones: Record<string, string> = { available: "bg-[#dff0e6] text-[#14532d]", published: "bg-[#dff0e6] text-[#14532d]", active: "bg-[#dff0e6] text-[#14532d]", completed: "bg-[#dff0e6] text-[#14532d]", paid: "bg-[#dff0e6] text-[#14532d]", reserved: "bg-accent/40 text-ink", new: "bg-accent/40 text-ink", overdue: "bg-danger/10 text-danger", sold: "bg-ink text-white", lost: "bg-line text-muted", draft: "bg-line text-ink", hidden: "bg-line text-muted" };
export const Tag = ({ tone, children }: { tone?: string; children: ReactNode }) => <span className={cn("inline-block whitespace-nowrap rounded-md px-2 py-0.5 text-sm font-semibold", tones[tone ?? ""] ?? "bg-pale text-primary")}>{children}</span>;
export const Card = ({ title, children, className, action }: { title?: ReactNode; children: ReactNode; className?: string; action?: ReactNode }) => <section className={cn("card p-4 md:p-5", className)}>{title && <div className="mb-3 flex items-center justify-between gap-3"><h2 className="text-lg font-bold">{title}</h2>{action}</div>}{children}</section>;
export const Empty = ({ children, action }: { children: ReactNode; action?: ReactNode }) => <div className="px-5 py-10 text-center"><p className="mx-auto max-w-md text-muted">{children}</p>{action && <div className="mt-4">{action}</div>}</div>;
/** Column label goes on every cell so the phone layout can show it. */
export function Table({ head, rows, label }: { head: string[]; rows: { key: string; cells: ReactNode[] }[]; label: string }) {
  return <div className="card overflow-x-auto"><table className="rtable" aria-label={label}><thead><tr>{head.map((h, i) => <th key={i} scope="col">{h || <span className="sr-only">Actions</span>}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r.key}>{r.cells.map((c, i) => <td key={i} data-label={i === 0 ? "" : head[i]}>{c}</td>)}</tr>)}</tbody></table></div>;
}
/** Records → choices for a select. */
export const opts = (l: { id: string; name: string }[] | null | undefined) => (l ?? []).map((x): [string, string] => [x.id, x.name]);
export const Pick = ({ name, label, value, options }: { name: string; label: string; value?: string; options: [string, string][] | Record<string, string> }) => <label className="block text-sm font-semibold lg:min-w-32 lg:max-w-44">{label}<select name={name} defaultValue={value ?? ""} className="field mt-1 font-normal"><option value="">All</option>{(Array.isArray(options) ? options : Object.entries(options)).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>;
export const Search = ({ value, label = "Search", placeholder }: { value?: string; label?: string; placeholder?: string }) => <label className="block text-sm font-semibold lg:w-52">{label}<input name="q" type="search" defaultValue={value} placeholder={placeholder} className="field mt-1 font-normal" /></label>;
export function Pager({ page, total, size, href }: { page: number; total: number; size: number; href: (p: number) => string }) {
  const pages = Math.ceil(total / size); if (pages < 2) return null;
  return <nav aria-label="Pages" className="mt-4 flex items-center justify-between"><p className="text-muted">Page {page} of {pages}</p><div className="flex gap-2">{page > 1 && <Link className="card px-4 py-2 font-semibold hover:border-muted" href={href(page - 1)}>Previous</Link>}{page < pages && <Link className="card px-4 py-2 font-semibold hover:border-muted" href={href(page + 1)}>Next</Link>}</div></nav>;
}

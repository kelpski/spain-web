import type { Metadata } from "next";
import { ActButton } from "@/components/admin/act-button";
import { FormDialog, type F } from "@/components/admin/record-form";
import { Card, Empty, Head, Tag } from "@/components/admin/ui";
import { deleteFaq, saveFaq } from "@/lib/admin/content";
import { oneSite } from "@/lib/admin/one-site";
import { requireStaff } from "@/lib/admin/session";
export const metadata: Metadata = { title: "Questions" };
export default async function Page() {
  const s = await requireStaff(), site = oneSite(s).id, [{ data }, { data: regions }] = await Promise.all([s.db.from("faqs").select("*").eq("site_id", site).order("sort"), s.db.from("regions").select("slug,name").eq("site_id", site).order("sort")]), places: [string, string][] = [["how-it-works", "How it works"], ...(regions ?? []).map((r): [string, string] => [r.slug, r.name])];
  const fields: F[] = [{ k: "question", label: "Question", required: true, wide: true }, { k: "answer", label: "Answer", type: "textarea", required: true }, { k: "placement", label: "Page", type: "select", options: places, empty: "Choose", required: true }, { k: "status", label: "Status", type: "select", options: [["published", "Published"], ["draft", "Draft"]] }, { k: "sort", label: "Position", type: "number" }];
  return <><Head title="Frequently asked questions" back={{ href: "/admin/content/", label: "Website content" }}><FormDialog title="Add a question" button="Add question" action={saveFaq.bind(null, site, null)} value={{ status: "published", sort: (data?.length ?? 0) + 1 }} fields={fields} /></Head><div className="space-y-5">{!data?.length && <div className="card"><Empty>No questions yet.</Empty></div>}{places.filter(([k]) => data?.some((f) => f.placement === k)).map(([k, l]) => <Card key={k} title={l}><ul className="divide-y divide-line">{data!.filter((f) => f.placement === k).map((f) => <li key={f.id} className="flex flex-wrap items-start justify-between gap-3 py-3"><div className="min-w-0 flex-1 basis-72"><p className="font-semibold">{f.question} {f.status === "draft" && <Tag tone="draft">Draft</Tag>}</p><p className="text-muted">{f.answer}</p></div><span className="flex gap-2"><FormDialog title="Edit question" button="Edit" size="xs" variant="subtle" value={f} action={saveFaq.bind(null, site, f.id)} fields={fields} /><ActButton variant="danger" action={deleteFaq.bind(null, site, f.id)} confirm={{ title: "Delete this question?", text: f.question, action: "Delete question" }}>Delete</ActButton></span></li>)}</ul></Card>)}</div></>;
}

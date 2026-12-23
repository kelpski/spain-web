import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActButton } from "@/components/admin/act-button";
import { FormDialog } from "@/components/admin/record-form";
import { Card, Head, Tag } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { requireOwner } from "@/lib/admin/session";
import { acceptSubmission, declineSubmission, deleteSubmission, noteSubmission, reopenSubmission, retrySubmissionEmails } from "@/lib/admin/submissions";
import { area, dateTime, hectares, money, waLink } from "@/lib/format";
import { LANGUAGES } from "@/lib/i18n/say";
import { SUBMISSION_STATUS, vocabulary } from "@/lib/options";
import { photoPaths } from "@/lib/submission";
import { serviceClient } from "@/lib/supabase/service";
import type { Json } from "@/lib/types";
export const metadata: Metadata = { title: "Home sent in" };
async function saveNote(id: string, v: Json) { "use server"; return noteSubmission(id, String(v.note ?? "")); }
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, s = await requireOwner(); if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data } = await s.db.from("property_submissions").select("*").eq("id", id).maybeSingle(); if (!data) notFound();
  const x = data as Json, d = x.details as Json, words = vocabulary(x.site_id);
  const [{ data: features }, { data: mails }, photos] = await Promise.all([s.db.from("features").select("slug,name"), s.db.from("email_jobs").select("*").eq("submission_id", id).order("created_at"),
    x.status !== "accepted" && x.photo_count ? serviceClient().storage.from("uploads").createSignedUrls(photoPaths(id, x.photo_count), 900) : { data: [] }]);
  const shown = (photos.data ?? []).filter((p) => p.signedUrl && !p.error).map((p) => ({ path: p.path!, url: p.signedUrl! })), unsent = mails?.some((m) => m.status !== "sent");
  const rows = ([["Email", <a key="e" className="link break-all" href={`mailto:${x.email}`}>{x.email}</a>], ["Phone", <a key="p" className="link" href={`tel:${x.phone}`}>{x.phone}</a>], ["Language", LANGUAGES[x.locale] ?? x.locale], ["Kind of home", words.types[d.property_type]], ["Location", d.location], ["Asking price", d.asking_price && money(d.asking_price)], ["Bedrooms", d.bedrooms], ["Bathrooms", d.bathrooms], ["Living area", d.living_area && area(d.living_area)], ["Land", d.land_area && hectares(d.land_area)], ["Condition", d.condition && words.conditions[d.condition]], ["Features", ((d.features ?? []) as string[]).map((f) => features?.find((y) => y.slug === f)?.name).filter(Boolean).join(", ")]] as [string, React.ReactNode][]).filter((r) => r[1]);
  return <>
    <Head title={`${words.types[d.property_type]}, ${d.location}`} back={{ href: "/admin/submissions/", label: "All homes sent in" }} note={`From ${x.name}, ${dateTime(x.created_at)}`}>
      <Tag tone={{ new: "new", accepted: "available", declined: "lost" }[x.status as string]}>{SUBMISSION_STATUS[x.status as keyof typeof SUBMISSION_STATUS]}</Tag>
      {x.status === "new" && <ActButton size="sm" variant="outline" action={declineSubmission.bind(null, id)}>Decline</ActButton>}
      {x.status === "declined" && <ActButton size="sm" variant="outline" action={reopenSubmission.bind(null, id)}>Look at it again</ActButton>}
      {x.status !== "accepted" ? <ActButton size="sm" variant="primary" action={acceptSubmission.bind(null, id)}>Accept and make a draft</ActButton> : x.property_id && <Button size="sm" asChild><Link href={`/admin/properties/${x.property_id}/`}>Open the property</Link></Button>}</Head>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="space-y-5">
        <Card title="The home"><p className="mb-4 whitespace-pre-wrap text-base">{d.description}</p><dl className="grid grid-cols-[8.5rem_1fr] gap-x-3 gap-y-2">{rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="mt-4 flex flex-wrap gap-2"><Button size="sm" variant="outline" asChild><a href={`mailto:${x.email}`}>Write an email</a></Button><Button size="sm" variant="outline" asChild><a href={waLink(x.phone)} target="_blank" rel="noreferrer">WhatsApp</a></Button></div></Card>
        <Card title="Photographs">{x.status === "accepted" ? <p className="text-muted">They are with the property now.</p> : !shown.length ? <p className="text-muted">No photographs were sent.</p>
          : <ul className="grid grid-cols-2 gap-2 md:grid-cols-3">{shown.map((p, i) => <li key={p.path} className="aspect-[4/3] overflow-hidden bg-pale"><a href={p.url} target="_blank" rel="noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element -- private file behind a link that expires */}
            <img src={p.url} alt={`Photograph ${i + 1}`} loading="lazy" className="size-full object-cover" /></a></li>)}</ul>}</Card>
      </div>
      <div className="space-y-5">
        <Card title="What happens when you accept"><p className="text-muted">The home becomes a draft property with these details and photographs. Before it can be public you still add the area, the agency, the energy class and the publication permission, as for every other home.</p></Card>
        <Card title="Note" action={<FormDialog title="Note" button={x.note ? "Change" : "Add"} size="xs" variant="outline" submit="Save note" action={saveNote.bind(null, id)} value={{ note: x.note }} fields={[{ k: "note", label: "Only visible here", type: "textarea" }]} />}><p className={x.note ? "whitespace-pre-wrap" : "text-muted"}>{x.note || "No note."}</p></Card>
        <Card title="Emails" action={unsent && <ActButton action={retrySubmissionEmails.bind(null, id)}>Send again</ActButton>}><ul className="space-y-2">{(mails ?? []).map((m) => <li key={m.id}><span className="font-medium">{m.template === "submission_notification" ? "Notification to you" : "Confirmation to the sender"}</span> <Tag tone={({ sent: "available", failed: "overdue" } as Json)[m.status]}>{({ sent: "Sent", failed: "Failed", queued: "Waiting", sending: "Sending" } as Json)[m.status]}</Tag>{m.last_error && <span className="block text-sm text-muted">{m.last_error}</span>}</li>)}</ul></Card>
        <ActButton variant="danger" size="sm" to="/admin/submissions/" action={deleteSubmission.bind(null, id)} confirm={{ title: "Delete this home?", text: "The sender's details and photographs are deleted. A property made from it stays. This can't be undone.", action: "Delete" }}>Delete</ActButton>
      </div>
    </div></>;
}

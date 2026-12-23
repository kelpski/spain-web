import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActButton } from "@/components/admin/act-button";
import { AssignSelect, NoteForm, StageSelect } from "@/components/admin/enquiry-controls";
import { FormDialog } from "@/components/admin/record-form";
import { Card, Head, opts, Tag } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { addReminder, deleteEnquiry, finishReminder, introduce, retryEmails } from "@/lib/admin/crm";
import { requireOwner } from "@/lib/admin/session";
import { date, dateTime, waLink } from "@/lib/format";
import { BUDGETS, ENQUIRY_TYPES, STAGES, TIMEFRAMES, vocabulary } from "@/lib/options";
import type { Json } from "@/lib/types";
export const metadata: Metadata = { title: "Enquiry" };
const stage = (k: string) => STAGES[k as keyof typeof STAGES] ?? k;
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, { db, sites } = await requireOwner(); if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data: e } = await db.from("enquiries").select("*").eq("id", id).maybeSingle(); if (!e) notFound();
  const one = (t: string, x: string | null, c: string) => x ? db.from(t).select(c).eq("id", x).maybeSingle() : Promise.resolve({ data: null });
  const [prop, area, acts, rem, intro, mails, agencies, people, others, deals] = await Promise.all([one("properties", e.property_id, "id,title,reference"), one("areas", e.area_id, "name"), db.from("activities").select("*").eq("enquiry_id", id).order("created_at", { ascending: false }), db.from("reminders").select("*").eq("enquiry_id", id).is("done_at", null).order("due_on"), db.from("introductions").select("*").eq("enquiry_id", id).order("introduced_at", { ascending: false }), db.from("email_jobs").select("*").eq("enquiry_id", id).order("created_at"), db.from("agencies").select("id,name").eq("site_id", e.site_id).order("name"), db.from("profiles").select("id,full_name,email").eq("role", "owner"), e.contact_id ? db.from("enquiries").select("id,type,created_at,stage").eq("contact_id", e.contact_id).neq("id", id).order("created_at", { ascending: false }).limit(10) : { data: [] }, db.from("deals").select("id,title").eq("enquiry_id", id)]);
  const p = prop.data as unknown as Json | null, a = area.data as unknown as Json | null, d = e.details as Json, who = new Map((people.data ?? []).map((x) => [x.id, x.full_name || x.email])), ag = new Map((agencies.data ?? []).map((x) => [x.id, x.name])), today = new Date().toISOString().slice(0, 10);
  const rows = ([["Email", <a key="e" className="link break-all" href={`mailto:${e.email}`}>{e.email}</a>], ["Phone", e.phone && <a key="p" className="link" href={`tel:${e.phone}`}>{e.phone}</a>], ["Prefers", ({ email: "Email", phone: "Phone", whatsapp: "WhatsApp" } as Json)[e.preferred_contact]], ["Property", p && <Link key="r" className="link" href={`/admin/properties/${p.id}/`}>{p.title} ({p.reference})</Link>], ["Area", a?.name], ["Location", d.location], ["Property type", vocabulary(e.site_id).types[d.property_type]], ["Budget", BUDGETS[d.budget as keyof typeof BUDGETS]], ["Timeframe", TIMEFRAMES[d.timeframe as keyof typeof TIMEFRAMES]], ["Asking price", d.asking_price], ["Marketing email", e.marketing_consent ? "Agreed" : "Not agreed"]] as [string, React.ReactNode][]).filter((r) => r[1]);
  const track = Object.entries(e.attribution as Json).filter(([, v]) => v), names: Json = { landing_page: "First page", submission_page: "Sent from", referrer: "Came from", utm_source: "Source tag", utm_medium: "Medium tag", utm_campaign: "Campaign", utm_content: "Content tag" };
  const line = (x: Json) => x.kind === "stage" ? `Moved from ${stage(x.data.from)} to ${stage(x.data.to)}` : x.kind === "assignment" ? (x.data.to ? `Assigned to ${who.get(x.data.to) ?? "a colleague"}` : "Assignment removed") : x.kind === "introduction" ? `${x.body}, ${dateTime(x.data.at)}` : x.body;
  const unsent = mails.data?.some((m) => m.status !== "sent");
  return <>
    <Head title={e.name} back={{ href: "/admin/enquiries/", label: "All enquiries" }} note={`${ENQUIRY_TYPES[e.type as keyof typeof ENQUIRY_TYPES]} enquiry, ${dateTime(e.created_at)}${sites.length > 1 ? `, ${sites.find((s) => s.id === e.site_id)?.country}` : ""}`}><StageSelect id={id} stage={e.stage} label="Stage" /></Head>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <div className="space-y-5">
        <Card>{e.message && <p className="mb-4 whitespace-pre-wrap text-base">{e.message}</p>}<dl className="grid grid-cols-[8.5rem_1fr] gap-x-3 gap-y-2">{rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-muted">{k}</dt><dd>{v}</dd></div>)}</dl>
          <div className="mt-4 flex flex-wrap gap-2"><Button size="sm" variant="outline" asChild><a href={`mailto:${e.email}?subject=${encodeURIComponent(p ? `${p.title} (${p.reference})` : "Your enquiry")}`}>Write an email</a></Button>{e.phone && <Button size="sm" variant="outline" asChild><a href={waLink(e.phone)} target="_blank" rel="noreferrer">WhatsApp</a></Button>}</div></Card>
        <Card title="History"><NoteForm id={id} /><ol className="mt-5 space-y-3 border-t border-line pt-4">{(acts.data ?? []).map((x) => <li key={x.id}><p className="whitespace-pre-wrap">{line(x)}</p><p className="text-sm text-muted">{x.kind === "note" ? "Note, " : ""}{dateTime(x.created_at)}{x.actor_id && who.get(x.actor_id) ? `, ${who.get(x.actor_id)}` : ""}</p></li>)}</ol></Card>
      </div>
      <div className="space-y-5">
        <Card title="Introductions" action={<FormDialog title="Record an introduction" button="Record" size="xs" variant="outline" submit="Record introduction" action={introduce.bind(null, id)} value={{ agency_id: e.agency_id ?? "", method: "Email" }} fields={[{ k: "agency_id", label: "Agency", type: "select", empty: "Choose", options: opts(agencies.data), required: true }, { k: "introduced_at", label: "Date and time", type: "time", hint: "Leave empty for now" }, { k: "method", label: "How", hint: "Email, phone, WhatsApp" }, { k: "notes", label: "Notes", type: "textarea" }]} />}>
          {!intro.data?.length ? <p className="text-muted">Record when you introduce this person to an agency. The exact time is your evidence for the commission.</p> : <ul className="space-y-3">{intro.data.map((x) => <li key={x.id}><p className="font-semibold">{ag.get(x.agency_id)}</p><p className="text-sm text-muted">{dateTime(x.introduced_at)}{x.method && `, ${x.method}`}</p>{x.notes && <p className="text-sm">{x.notes}</p>}</li>)}</ul>}</Card>
        <Card title="Reminders" action={<FormDialog title="Add a reminder" button="Add" size="xs" variant="outline" submit="Add reminder" action={addReminder.bind(null, id)} fields={[{ k: "due_on", label: "Date", type: "date", required: true }, { k: "body", label: "What to do", required: true }]} />}>
          {!rem.data?.length ? <p className="text-muted">No open reminders.</p> : <ul className="space-y-3">{rem.data.map((x) => <li key={x.id} className="flex items-start justify-between gap-3"><span><Tag tone={x.due_on <= today ? "overdue" : ""}>{date(x.due_on, { day: "numeric", month: "short" })}</Tag> {x.body}</span><ActButton action={finishReminder.bind(null, x.id)}>Done</ActButton></li>)}</ul>}</Card>
        <Card title="Assigned to"><AssignSelect id={id} value={e.assigned_to} people={[...who.entries()]} /></Card>
        <Card title="Deal">{deals.data?.length ? deals.data.map((x) => <p key={x.id}><Link className="link" href={`/admin/deals/${x.id}/`}>{x.title}</Link></p>) : <Button size="sm" variant="subtle" asChild><Link href={`/admin/deals/new/?enquiry=${id}`}>Start a deal</Link></Button>}</Card>
        {e.contact_id && <Card title="Contact"><p><Link className="link" href={`/admin/contacts/${e.contact_id}/`}>Open contact profile</Link></p>{!!others.data?.length && <ul className="mt-2 space-y-1">{others.data.map((x) => <li key={x.id}><Link className="link" href={`/admin/enquiries/${x.id}/`}>{ENQUIRY_TYPES[x.type as keyof typeof ENQUIRY_TYPES]}, {date(x.created_at)}</Link></li>)}</ul>}</Card>}
        <Card title="Emails" action={unsent && <ActButton action={retryEmails.bind(null, id)}>Send again</ActButton>}><ul className="space-y-2">{(mails.data ?? []).map((m) => <li key={m.id}><span className="font-medium">{m.template === "notification" ? "Notification to you" : "Confirmation to the sender"}</span> <Tag tone={({ sent: "available", failed: "overdue" } as Json)[m.status]}>{({ sent: "Sent", failed: "Failed", queued: "Waiting", sending: "Sending" } as Json)[m.status]}</Tag>{m.last_error && <span className="block text-sm text-muted">{m.last_error}</span>}</li>)}</ul></Card>
        {track.length > 0 && <Card title="Where it came from"><dl className="space-y-1.5 text-sm">{track.map(([k, v]) => <div key={k}><dt className="text-muted">{names[k] ?? k}</dt><dd className="break-all">{String(v)}</dd></div>)}</dl></Card>}
        <ActButton variant="danger" size="sm" to="/admin/enquiries/" action={deleteEnquiry.bind(null, id)} confirm={{ title: "Delete this enquiry?", text: "Its notes, reminders and introduction records go with it. This can't be undone.", action: "Delete enquiry" }}>Delete enquiry</ActButton>
      </div>
    </div>
  </>;
}

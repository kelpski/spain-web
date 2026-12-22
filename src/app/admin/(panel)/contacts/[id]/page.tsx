import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActButton } from "@/components/admin/act-button";
import { RecordForm } from "@/components/admin/record-form";
import { Card, Head, Tag } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { eraseContact, mergeContacts, saveContact } from "@/lib/admin/crm";
import { requireOwner } from "@/lib/admin/session";
import { date, dateTime } from "@/lib/format";
import { ENQUIRY_TYPES, STAGES } from "@/lib/options";
export const metadata: Metadata = { title: "Contact" };
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, { db } = await requireOwner(); if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data: c } = await db.from("contacts").select("*").eq("id", id).maybeSingle(); if (!c) notFound();
  const [e, d, same, consent] = await Promise.all([db.from("enquiries").select("id,type,stage,created_at").eq("contact_id", id).order("created_at", { ascending: false }), db.from("deals").select("id,title").eq("contact_id", id), c.phone_normalized ? db.from("contacts").select("id,name,email,phone").eq("phone_normalized", c.phone_normalized).neq("id", id) : { data: [] }, db.from("consent_records").select("id,choices,policy_version,created_at").eq("contact_id", id).order("created_at", { ascending: false })]);
  return <><Head title={c.name} back={{ href: "/admin/contacts/", label: "All contacts" }}><Button size="sm" variant="subtle" asChild><a href={`/admin/api/export/?kind=contact&id=${id}`} download>Export their data</a></Button></Head>
    {!!same.data?.length && <Card className="mb-5" title="This may be the same person"><ul className="space-y-2">{same.data.map((x) => <li key={x.id} className="flex flex-wrap items-center justify-between gap-2"><span><Link className="link" href={`/admin/contacts/${x.id}/`}>{x.name}</Link> <span className="text-muted">{x.email}, same phone number</span></span><ActButton action={mergeContacts.bind(null, id, x.id)} confirm={{ title: "Merge these contacts?", text: `The enquiries and deals of ${x.name} (${x.email}) move to this contact, and the other record is removed. This can't be undone.`, action: "Merge" }}>Merge into this one</ActButton></li>)}</ul></Card>}
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_21rem]"><Card title="Details"><RecordForm action={saveContact.bind(null, id)} value={{ name: c.name, email: c.email, phone: c.phone, notes: c.notes, marketing_consent: c.marketing_consent }} fields={[{ k: "name", label: "Name", required: true, wide: true }, { k: "email", label: "Email", type: "email" }, { k: "phone", label: "Phone", type: "tel" }, { k: "notes", label: "Notes", type: "textarea" }, ...(c.marketing_consent ? [{ k: "marketing_consent", label: "Agreed to marketing email. Untick it when they ask to stop.", type: "check" as const }] : [])]} /></Card>
      <div className="space-y-5"><Card title="Enquiries"><ul className="space-y-2">{(e.data ?? []).map((x) => <li key={x.id} className="flex justify-between gap-2"><Link className="link" href={`/admin/enquiries/${x.id}/`}>{ENQUIRY_TYPES[x.type as keyof typeof ENQUIRY_TYPES]}, {date(x.created_at)}</Link><Tag tone={x.stage}>{STAGES[x.stage as keyof typeof STAGES]}</Tag></li>)}</ul></Card>
        {!!d.data?.length && <Card title="Deals">{d.data.map((x) => <p key={x.id}><Link className="link" href={`/admin/deals/${x.id}/`}>{x.title}</Link></p>)}</Card>}
        {!!consent.data?.length && <Card title="Consent history"><ul className="space-y-1 text-sm">{consent.data.map((x) => <li key={x.id}>Marketing email agreed, {dateTime(x.created_at)}{x.policy_version && `, privacy policy ${x.policy_version}`}</li>)}</ul></Card>}
        <ActButton variant="danger" size="sm" to="/admin/contacts/" action={eraseContact.bind(null, id)} confirm={{ title: `Erase ${c.name}?`, text: "The contact, every enquiry, its notes and consent records are deleted for good. Deals stay as financial records without the person. Use this when someone asks you to delete their data.", action: "Erase personal data" }}>Erase personal data</ActButton></div></div></>;
}

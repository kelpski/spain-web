import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ActButton } from "@/components/admin/act-button";
import { agencyFields } from "@/components/admin/agency-fields";
import { Documents } from "@/components/admin/documents";
import { FormDialog, RecordForm, type F } from "@/components/admin/record-form";
import { Card, Head, opts } from "@/components/admin/ui";
import { deleteAgency, deleteAgencyContact, saveAgency, saveAgencyContact } from "@/lib/admin/crm";
import { requireOwner } from "@/lib/admin/session";
import { dateTime } from "@/lib/format";
export const metadata: Metadata = { title: "Agency" };
const person: F[] = [{ k: "name", label: "Name", required: true }, { k: "position", label: "Position" }, { k: "email", label: "Email", type: "email" }, { k: "phone", label: "Phone", type: "tel" }, { k: "is_main", label: "Main contact", type: "check" }];
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params, { db } = await requireOwner(); if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data: a } = await db.from("agencies").select("*").eq("id", id).maybeSingle(); if (!a) notFound();
  const [regions, areas, people, docs, props, intros] = await Promise.all([db.from("regions").select("id,name").eq("site_id", a.site_id).order("sort"), db.from("areas").select("id,name").eq("site_id", a.site_id).order("sort"), db.from("agency_contacts").select("*").eq("agency_id", id).order("is_main", { ascending: false }), db.from("agency_documents").select("*").eq("agency_id", id).order("created_at", { ascending: false }), db.from("property_private").select("property_id").eq("agency_id", id).limit(1000), db.from("introductions").select("id,enquiry_id,introduced_at").eq("agency_id", id).order("introduced_at", { ascending: false }).limit(10)]);
  return <><Head title={a.name} back={{ href: "/admin/agencies/", label: "All agencies" }} />
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_22rem]"><Card title="Details"><RecordForm action={saveAgency.bind(null, id)} value={a} fields={agencyFields({ regions: opts(regions.data), areas: opts(areas.data) })} /></Card>
      <div className="space-y-5"><Card title="People" action={<FormDialog title="Add a person" button="Add" size="xs" variant="outline" action={saveAgencyContact.bind(null, id, null)} fields={person} />}>{!people.data?.length ? <p className="text-muted">Nobody added yet.</p> : <ul className="space-y-4">{people.data.map((c) => <li key={c.id}><p className="font-semibold">{c.name}{c.is_main && <span className="font-normal text-muted">, main contact</span>}</p><p className="text-sm">{[c.position, c.email, c.phone].filter(Boolean).join(", ")}</p><div className="mt-1 flex gap-2"><FormDialog title="Edit person" button="Edit" size="xs" variant="subtle" value={c} action={saveAgencyContact.bind(null, id, c.id)} fields={person} /><ActButton variant="danger" action={deleteAgencyContact.bind(null, c.id)} confirm={{ title: `Remove ${c.name}?`, text: "The contact details are deleted.", action: "Remove" }}>Remove</ActButton></div></li>)}</ul>}</Card>
        <Card title="Agreements and documents"><Documents agency={id} list={docs.data ?? []} /></Card>
        <Card title="Activity"><p><Link className="link" href={`/admin/properties/?agency=${id}`}>{props.data?.length ?? 0} {props.data?.length === 1 ? "property" : "properties"}</Link></p>{!!intros.data?.length && <><p className="mt-3 font-semibold">Latest introductions</p><ul>{intros.data.map((i) => <li key={i.id}><Link className="link" href={`/admin/enquiries/${i.enquiry_id}/`}>{dateTime(i.introduced_at)}</Link></li>)}</ul></>}</Card>
        <ActButton variant="danger" size="sm" to="/admin/agencies/" action={deleteAgency.bind(null, id)} confirm={{ title: `Delete ${a.name}?`, text: "Its people and documents are deleted too. An agency with properties, introductions or deals can't be deleted.", action: "Delete agency" }}>Delete agency</ActButton></div></div></>;
}

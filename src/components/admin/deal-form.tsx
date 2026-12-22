"use client";
import { RecordForm } from "./record-form";
import { saveDeal } from "@/lib/admin/crm";
import { toNumber } from "@/lib/admin/property-input";
import { money } from "@/lib/format";
import { DEAL_STAGES, PAYMENT } from "@/lib/options";
import type { Json } from "@/lib/types";
type O = [string, string][];
export function DealForm({ id, value, sites, contacts, properties, agencies, enquiries }: { id: string | null; value: Json; sites: O; contacts: O; properties: O; agencies: O; enquiries: O }) {
  return <RecordForm action={(v) => saveDeal(id, v)} value={value} submit={id ? "Save" : "Add deal"} to={id ? undefined : "/admin/deals/:id/"} fields={[{ k: "title", label: "Name of the deal", required: true, wide: true, hint: "For example “Villa in Santa Ponsa, Meyer”" }, ...(id ? [] : [{ k: "site_id", label: "Website", type: "select" as const, options: sites, empty: "Choose", required: true }]), { k: "stage", label: "Stage", type: "select", options: Object.entries(DEAL_STAGES) },
    { k: "contact_id", label: "Client", type: "select", options: contacts, empty: "None" }, { k: "enquiry_id", label: "Enquiry", type: "select", options: enquiries, empty: "None" }, { k: "property_id", label: "Property", type: "select", options: properties, empty: "None" }, { k: "agency_id", label: "Agency", type: "select", options: agencies, empty: "None" },
    { k: "introduced_on", label: "Introduced", type: "date" }, { k: "expected_completion", label: "Expected completion", type: "date" }, { k: "completed_on", label: "Completed", type: "date" }, { k: "currency", label: "Currency", type: "select", options: [["EUR", "EUR"], ["GBP", "GBP"], ["CHF", "CHF"], ["USD", "USD"]] }, { k: "transaction_value", label: "Sale price", type: "number" }, { k: "percentage", label: "Your share (%)", type: "number", hint: "Percentage of the sale price" }, { k: "payment_status", label: "Payment", type: "select", options: Object.entries(PAYMENT) }, { k: "payment_date", label: "Payment date", type: "date" }, { k: "notes", label: "Notes", type: "textarea" }]}>
    {(v) => { const a = toNumber(v.transaction_value), p = toNumber(v.percentage); return a && p ? <p className="rounded-brand bg-pale p-4">Commission: <b className="text-lg">{money(Math.round(a * p) / 100, v.currency)}</b></p> : null; }}</RecordForm>;
}

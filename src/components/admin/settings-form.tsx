"use client";
import { useState } from "react";
import { Button } from "../ui/button";
import { SchemaFields } from "./fields";
import { useAct, useLeaveGuard } from "./kit";
import { Card } from "./ui";
import { saveSettings } from "@/lib/admin/content";
import type { FieldDef } from "@/lib/content-schema";
import type { Json } from "@/lib/types";
const t = (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "text", hint }), a = (key: string, label: string, hint?: string): FieldDef => ({ key, label, kind: "textarea", hint });
const GROUPS: { key: string; title: string; note?: string; fields: FieldDef[] }[] = [
  { key: "contact", title: "Contact details", note: "Shown on the website. Empty fields stay hidden.", fields: [t("email", "Public email"), t("phone", "Phone", "With the country code, for example +34 600 000 000"), t("whatsapp", "WhatsApp number", "With the country code. WhatsApp buttons appear once this is filled in."), t("person_name", "Contact person"), t("person_role", "Position"), a("person_bio", "Short introduction"), { key: "person_photo", label: "Photograph of the contact person", kind: "image" }] },
  { key: "notifications", title: "Enquiry emails", fields: [t("notify_email", "Send new enquiries to"), t("from_email", "Send emails from", "Must belong to a domain that is verified with your email service"), t("reply_to", "Replies go to", "Leave empty to use the public email")] },
  { key: "company", title: "Company", fields: [t("legal_name", "Legal name"), t("registration", "Registration number"), t("vat", "VAT number"), a("address", "Registered address")] },
  { key: "navigation", title: "Menu", fields: [{ key: "header", label: "Header links", kind: "list", item: "Link", max: 8, fields: [t("label", "Text"), t("href", "Address", "Without the language, for example /areas/")] }, t("sister_label", "Name of the sister website"), t("sister_url", "Link to the sister website", "Leave empty until that website is live")] },
  { key: "social", title: "Social media", fields: [{ key: "accounts", label: "Accounts", kind: "list", item: "Account", max: 10, fields: [t("label", "Name"), t("url", "Link")] }] },
  { key: "sharing", title: "When a page is shared", note: "Used for pages without their own text or photograph.", fields: [t("title", "Title"), a("description", "Description"), { key: "image", label: "Photograph", kind: "image" }] },
  { key: "analytics", title: "Visitor statistics", fields: [t("dashboard_url", "Link to your analytics dashboard", "Appears as a button on the Analytics page")] },
  { key: "retention", title: "How long personal data is kept", note: "Lost and completed enquiries without a deal are deleted after this time. Agree the number with your legal adviser.", fields: [t("enquiry_months", "Months", "Leave empty to keep them")] },
];
function Group({ site, g, value }: { site: string; g: (typeof GROUPS)[number]; value: Json }) {
  const [v, setV] = useState(value), [dirty, setDirty] = useState(false), { run, busy } = useAct(); useLeaveGuard(dirty);
  return <Card title={g.title}>{g.note && <p className="mb-4 text-muted">{g.note}</p>}<SchemaFields fields={site === "italy" ? g.fields.map((f) => (f.hint?.includes("+34") ? { ...f, hint: f.hint.replace("+34 600 000 000", "+39 055 000 0000") } : f)) : g.fields} site={site} value={v} onChange={(x) => { setV(x); setDirty(true); }} /><Button className="mt-4" size="sm" disabled={!dirty || busy} onClick={() => run(() => saveSettings(site, g.key, v), () => setDirty(false))}>Save {g.title.toLowerCase()}</Button></Card>;
}
export const SettingsForms = ({ site, values }: { site: string; values: Record<string, Json> }) => <div className="max-w-3xl space-y-5">{GROUPS.map((g) => <Group key={g.key} site={site} g={g} value={values[g.key] ?? {}} />)}</div>;

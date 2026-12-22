import type { Metadata } from "next";
import { AuthCard, ConfirmForm } from "@/components/admin/auth-forms";
export const metadata: Metadata = { title: "Welcome", referrer: "no-referrer" };
/** A button rather than an automatic step: mail scanners that open links must not use up the invitation. */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) { const q = await searchParams; return <AuthCard title={q.type === "recovery" ? "Reset your password" : "Welcome"}><ConfirmForm token={q.token_hash ?? ""} type={q.type ?? ""} /></AuthCard>; }

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard, SecurityForm } from "@/components/admin/auth-forms";
import { signOut } from "@/lib/admin/auth-actions";
import { getStaff } from "@/lib/admin/session";
export const metadata: Metadata = { title: "Two-factor" };
export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const s = await getStaff(); if (!s) redirect("/admin/login/"); if (s.aal === "aal2") redirect("/admin/");
  return <AuthCard title={s.factors.length ? "Enter your code" : "Set up two-factor"}><SecurityForm factor={s.factors[0]?.id ?? null} next={(await searchParams).next} /><form action={signOut} className="mt-4"><button className="link min-h-11">Sign out</button></form></AuthCard>;
}

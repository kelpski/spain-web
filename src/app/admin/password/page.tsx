import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard, PasswordForm } from "@/components/admin/auth-forms";
import { getStaff } from "@/lib/admin/session";
export const metadata: Metadata = { title: "Choose a password" };
export default async function Page() { const s = await getStaff(); if (!s) redirect("/admin/login/"); if (s.factors.length && s.aal !== "aal2") redirect("/admin/security/?next=password"); return <AuthCard title="Choose a password"><PasswordForm /></AuthCard>; }

import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard, LoginForm } from "@/components/admin/auth-forms";
import { getStaff } from "@/lib/admin/session";
export const metadata: Metadata = { title: "Sign in" };
export default async function Page() { if (await getStaff()) redirect("/admin/"); return <AuthCard title="Sign in"><LoginForm /></AuthCard>; }

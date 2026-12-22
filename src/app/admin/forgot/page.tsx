import type { Metadata } from "next";
import { AuthCard, ForgotForm } from "@/components/admin/auth-forms";
export const metadata: Metadata = { title: "Reset password" };
export default function Page() { return <AuthCard title="Reset your password"><ForgotForm /></AuthCard>; }

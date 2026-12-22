import type { Metadata, Viewport } from "next";
import "@/app/globals.css";
import { manrope } from "@/lib/fonts";
export const metadata: Metadata = { title: { template: "%s | Admin", default: "Admin" }, robots: { index: false, follow: false }, icons: { icon: "/brand/spain-icon.svg", apple: "/brand/spain-icon-180.png" } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };
export const dynamic = "force-dynamic";
export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth" data-site="admin" className={manrope.variable}><body>{children}</body></html>;
}

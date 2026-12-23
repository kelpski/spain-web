"use client";
import Link from "next/link";
import { useSay } from "@/components/shared/words";
import { Button } from "@/components/ui/button";
export default function NotFound() {
  const _ = useSay();
  return <div className="wrap section"><h1 className="t-page">{_("We can't find that page")}</h1><p className="t-body mt-5 max-w-xl text-muted">{_("The address may have changed, or the page may have been removed.")}</p><div className="mt-8 flex flex-wrap gap-3"><Button asChild><Link href={`/${_.lang}/properties/`}>{_("See homes for sale")}</Link></Button><Button asChild variant="outline"><Link href={`/${_.lang}/`}>{_("Go to the homepage")}</Link></Button></div></div>;
}

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { en } from "@/lib/i18n/en";
export default function NotFound() {
  return <div className="wrap section"><h1 className="t-page">{en.notFound.title}</h1><p className="t-body mt-5 max-w-xl text-muted">{en.notFound.text}</p><div className="mt-8 flex flex-wrap gap-3"><Button asChild><Link href="/en/properties/">See homes for sale</Link></Button><Button asChild variant="outline"><Link href="/en/">Go to the homepage</Link></Button></div></div>;
}

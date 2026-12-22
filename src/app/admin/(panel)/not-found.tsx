import Link from "next/link";
export default function NotFound() { return <div className="card p-8 text-center"><h1 className="mb-2 text-xl font-bold">This record isn&apos;t here</h1><p className="mb-4 text-muted">It may have been deleted, or your account can&apos;t open it.</p><Link className="link" href="/admin/">Back to the overview</Link></div>; }

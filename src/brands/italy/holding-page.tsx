/** Italy has its own brief, still to come. Until then its domain shows this page and nothing from Spain. */
export function HoldingPage({ name }: { name: string }) {
  return <main className="grid min-h-dvh place-items-center bg-sand p-8 text-center"><div><h1 className="t-page text-primary">{name}</h1><p className="mt-4 text-muted">This website is in preparation.</p></div></main>;
}

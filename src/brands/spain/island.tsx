import Link from "next/link";
import coast from "@/lib/geo/mallorca.json";

const K = Math.cos((39.6 * Math.PI) / 180), S = 560, X0 = 2.02, Y0 = 40.0;
const px = (lng: number) => +((lng - X0) * K * S).toFixed(1), py = (lat: number) => +((Y0 - lat) * S).toFixed(1);

/** Mallorca drawn from its real coastline, with every published area as a link. South-west names line up at sea, tied to their place. */
/** The same drawing without links: shows roughly where a home is. */
export function IslandMark({ lat, lng }: { lat: number; lng: number }) {
  return (
    <svg viewBox="0 0 640 440" className="h-full w-full" aria-hidden>
      <g fill="#fff" stroke="var(--c-primary)" strokeWidth="1.25" strokeLinejoin="round">{(coast as number[][][]).map((r, i) => <path key={i} d={"M" + r.map((c) => `${px(c[0])} ${py(c[1])}`).join("L") + "Z"} />)}</g>
      <circle cx={px(lng)} cy={py(lat)} r="22" fill="var(--c-primary)" opacity=".16" /><circle cx={px(lng)} cy={py(lat)} r="7" fill="var(--c-primary)" stroke="#fff" strokeWidth="2" />
    </svg>
  );
}
export function Island({ places, className }: { places: { name: string; href: string; lat: number; lng: number }[]; className?: string }) {
  const west = places.filter((p) => p.lng < 2.7).sort((a, b) => b.lat - a.lat), rest = places.filter((p) => p.lng >= 2.7);
  const top = 268 - west.length * 17;
  return (
    <svg viewBox="0 0 640 440" className={className} role="group" aria-label="Map of Mallorca with links to each area">
      <g fill="var(--c-pale)" stroke="var(--c-primary)" strokeWidth="1.25" strokeLinejoin="round">
        {(coast as number[][][]).map((r, i) => <path key={i} d={"M" + r.map((c) => `${px(c[0])} ${py(c[1])}`).join("L") + "Z"} />)}
      </g>
      {west.map((p, i) => {
        const y = top + i * 34, x = px(p.lng), cy = py(p.lat);
        return (
          <Link key={p.href} href={p.href} className="island-link">
            <rect x="0" y={y - 17} width="118" height="34" fill="transparent" /><path d={`M118 ${y}H136L${x} ${cy}`} fill="none" stroke="var(--c-muted)" strokeWidth=".75" />
            <circle cx={x} cy={cy} r="4.5" fill="var(--c-primary)" stroke="#fff" strokeWidth="1.5" /><text x="0" y={y + 5} fontSize="16" fontWeight="600" fill="var(--c-ink)" stroke="#fff" strokeWidth="4" paintOrder="stroke">{p.name}</text>
          </Link>
        );
      })}
      {rest.map((p) => (
        <Link key={p.href} href={p.href} className="island-link">
          <rect x={px(p.lng) - 8} y={py(p.lat) - 17} width="100" height="34" fill="transparent" /><circle cx={px(p.lng)} cy={py(p.lat)} r="4.5" fill="var(--c-primary)" stroke="#fff" strokeWidth="1.5" />
          <text x={px(p.lng) + 10} y={py(p.lat) + 5} fontSize="16" fontWeight="600" fill="var(--c-ink)" stroke="#fff" strokeWidth="4" paintOrder="stroke">{p.name}</text>
        </Link>
      ))}
    </svg>
  );
}

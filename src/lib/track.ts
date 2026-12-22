"use client";
/** Analytics events. They go nowhere until the visitor has accepted analytics and the provider script has loaded. */
export function track(event: string, props?: Record<string, string | number>) {
  const w = window as unknown as { plausible?: (e: string, o?: object) => void };
  w.plausible?.(event, props ? { props } : undefined);
}

export type Attribution = { landing_page?: string; submission_page?: string; referrer?: string; utm_source?: string; utm_medium?: string; utm_campaign?: string; utm_content?: string };
let first: Attribution | null = null;
/** Kept in memory only, for the length of the visit: nothing is stored on the device, so it needs no consent. */
export function captureAttribution() {
  if (first) return;
  const q = new URLSearchParams(location.search);
  const utm = (k: string) => q.get(k)?.slice(0, 100) || undefined;
  const external = document.referrer && !document.referrer.startsWith(location.origin) ? document.referrer.slice(0, 500) : undefined;
  first = { landing_page: location.pathname, referrer: external, utm_source: utm("utm_source"), utm_medium: utm("utm_medium"), utm_campaign: utm("utm_campaign"), utm_content: utm("utm_content") };
}
export const attribution = (): Attribution => ({ ...(first ?? {}), submission_page: location.pathname });

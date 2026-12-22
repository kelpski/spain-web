import type { Staff } from "./session";
/** Content belongs to one website, so with "All websites" chosen the first one is shown and named. */
export const oneSite = (s: Staff, want?: string) => s.sites.find((x) => x.id === want) ?? s.sites.find((x) => x.id === s.site) ?? s.sites[0];

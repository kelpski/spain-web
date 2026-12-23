import { expect, type APIRequestContext, type Page } from "@playwright/test";
export const GATEWAY = "http://127.0.0.1:54321";
export type Mail = { to: string[]; subject: string; link?: string; html?: string; text?: string; from?: string };
export const mailTo = async (to: string): Promise<Mail[]> => ((await (await fetch(`${GATEWAY}/_dev/mail`)).json()) as Mail[]).filter((m) => m.to.includes(to));
/** Every test gets its own address, as real visitors have, so the limit on repeated messages doesn't mix tests. */
export const ownAddress = () => ({ "x-forwarded-for": `10.${[0, 0, 0].map(() => Math.floor(Math.random() * 250) + 1).join(".")}` });
export const uid = () => Math.random().toString(36).slice(2, 8);
export async function noOverflow(page: Page) { expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), `sideways scrolling on ${page.url()}`).toBeLessThanOrEqual(0); }
export function watchErrors(page: Page) { const e: string[] = []; page.on("pageerror", (x) => e.push(x.message)); page.on("console", (m) => m.type() === "error" && !/status of (404|410|429|400|422)/.test(m.text()) && e.push(m.text())); return e; }
/** A plain visitor's request to the Italian website. Its local name only exists in the browser, so the host is sent along. */
export const ask = (r: APIRequestContext, path: string) => r.get(`http://localhost:3000${path}`, { headers: { host: "italy.localhost:3000", cookie: "" } });

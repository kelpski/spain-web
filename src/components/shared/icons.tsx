type P = { size?: number };
export const InstagramIcon = ({ size = 20 }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17.2 6.8h.01" /></svg>
);
const FacebookIcon = ({ size = 20 }: P) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M13.6 21.5v-8.1h2.8l.45-3.3H13.6V8c0-.95.28-1.6 1.65-1.6h1.75V3.5c-.3-.04-1.35-.13-2.55-.13-2.53 0-4.26 1.54-4.26 4.36v2.37H7.35v3.3h2.84v8.1z" /></svg>;
const XIcon = ({ size = 20 }: P) => <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="M13.9 10.6 20.6 3h-1.6l-5.8 6.6L8.6 3H3.2l7 10-7 8h1.6l6.1-7 4.9 7h5.4zm-2.15 2.45-.7-1L5.4 4.2h2.4l4.55 6.4.7 1 5.9 8.3h-2.4z" /></svg>;
const LinkIcon = ({ size = 20 }: P) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.500 5.600 12 3z" /></svg>;
/** The sign that belongs to an address. */
export function SocialIcon({ url, size }: { url: string } & P) {
  let h = ""; try { h = new URL(url).hostname.replace(/^www\./, ""); } catch { /* shown with the general sign */ }
  const Icon = /(^|\.)instagram\.com$/.test(h) ? InstagramIcon : /(^|\.)(facebook|fb)\.com$/.test(h) ? FacebookIcon : /(^|\.)(x|twitter)\.com$/.test(h) ? XIcon : LinkIcon;
  return <Icon size={size} />;
}

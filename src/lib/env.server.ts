import "server-only";
export const secrets = {
  supabaseKey: process.env.SUPABASE_SECRET_KEY ?? "",
  turnstile: process.env.TURNSTILE_SECRET_KEY ?? "",
  resend: process.env.RESEND_API_KEY ?? "",
  resendUrl: process.env.RESEND_API_URL || "https://api.resend.com",
  cron: process.env.CRON_SECRET ?? "",
  hash: process.env.HASH_SECRET ?? "",
};

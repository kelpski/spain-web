/** Creates (or invites) the first Owner. Usage: npm run create-owner -- name@example.com "Full Name" */
import { db, isLocal, ok } from "./lib";
const [email, name = ""] = process.argv.slice(2);
if (!email?.includes("@")) { console.error('Usage: npm run create-owner -- name@example.com "Full Name"'); process.exit(1); }
async function main() {
  const password = process.env.DEV_OWNER_PASSWORD;
  const { data, error } = isLocal && password ? await db.auth.admin.createUser({ email, password, email_confirm: true }) : await db.auth.admin.inviteUserByEmail(email, { redirectTo: `${process.env.ADMIN_URL || process.env.NEXT_PUBLIC_BASE_URL}/admin/confirm/` });
  if (error) throw error;
  ok(await db.from("profiles").upsert({ id: data.user!.id, email: email.toLowerCase(), full_name: name, role: "owner", is_active: true }).select("id"));
  console.log(isLocal && password ? "Owner created. Sign in at /admin/ and set up two-factor." : "Invitation sent. The Owner chooses a password from the email, then sets up two-factor.");
}
main().catch((e) => { console.error(e.message); process.exit(1); });

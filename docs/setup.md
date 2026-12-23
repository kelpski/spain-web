# Setup and going live

Do this first on a **staging** copy, then repeat for production with separate projects and keys. Nothing here changes the current website until the domain step in [migration.md](migration.md).

## Services

| Service | For | Notes |
|---|---|---|
| Vercel, Pro | Hosting | The five-minute email job needs a paid plan. Another Next.js host works too: call the two addresses in `vercel.json` on schedule |
| Supabase, Pro, EU region | Database, sign-in, files | Paid plan for daily backups and no pausing |
| Resend | Email | Needs records added to the domain |
| Cloudflare Turnstile | Spam protection | One widget per domain |
| Plausible | Visitor statistics | Optional |
| Map style provider | Background map | Optional. Without one the map shows only its own simple outline. Check the provider's commercial terms |
| Error monitoring (for example Sentry) | Alerts about faults | **Not connected.** Needs an account; until then errors are in the hosting log |

## Settings

Variables beginning `NEXT_PUBLIC_` are visible to visitors and are fixed when the site is built: after changing one, deploy again. All others are secret.

| Name | Value |
|---|---|
| `NEXT_PUBLIC_APP_ENV` | `production` on the live site only, otherwise `staging`. Production allows search engines and hides test records |
| `NEXT_PUBLIC_BASE_URL` | `https://buypropertyinspain.eu` |
| `ADMIN_URL` | Address of the admin, if different from the base address |
| `NEXT_PUBLIC_BASE_URL_ITALY` | Staging only: the address of the Italian website, if it has its own. In production the domain table decides |
| `DEFAULT_SITE` | `spain` on staging; **empty in production** |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase, project settings, API keys |
| `SUPABASE_SECRET_KEY` | Same place. Full access: hosting settings only |
| `RESEND_API_KEY` | Resend. Leave `RESEND_API_URL` out |
| `CRON_SECRET`, `HASH_SECRET` | Two different results of `openssl rand -hex 32` |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Cloudflare. Production refuses enquiries without them |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN`, `NEXT_PUBLIC_PLAUSIBLE_SRC` | Optional |
| `NEXT_PUBLIC_MAP_STYLE_URL` | Optional |

## Steps

1. **Supabase.** Create the project in an EU region, then:
   ```bash
   npx supabase login
   npx supabase link --project-ref <project id>
   npx supabase db push --dry-run    # read what will be applied
   npx supabase db push
   ```
2. **Sign-in.** In Supabase, Authentication:
   - Site URL: the admin's own address, for example `https://buypropertyinspain.eu`. Add `https://buypropertyinspain.eu/admin/**` to the redirect addresses.
   - New sign-ups **off**. Minimum password length 12. Authenticator app (TOTP) **on**.
   - Email templates "Invite user" and "Reset password": paste `supabase/templates/invite.html` and `recovery.html`. Without them the links in those emails won't work.
   - Custom SMTP: Resend's. The built-in sender is for testing only.

   `supabase/config.jsonc` holds the same settings for local use. Its Site URL is `localhost`, so don't push it to a live project unchanged.
3. **Resend.** Add the domain and its records (they only add to the existing ones, see migration.md).
4. **Hosting.** Import the repository, add the settings above, deploy.
5. **Content.** On your computer, with the project's address and secret key in `.env.local`:
   ```bash
   npm run seed:content
   npm run create-owner -- name@example.com "Full Name"
   ```
   Never run `seed:test` on production; it refuses anyway.
6. **First sign-in.** Open the invitation, choose a password, scan the two-factor code. Keep the backup of the authenticator app: only another Owner, or someone with access to Supabase, can reset it.
7. **Admin, Settings.** Contact details, sender and notification address, company details, how long to keep enquiries. Nothing is deleted automatically until that period is set.
8. **The Italian website**, once its domain is chosen. It uses the same hosting, database and admin panel:
   - Add the domain in the hosting, and its records at Resend and Turnstile.
   - In Supabase, SQL editor: `insert into site_domains (host, site_id, is_primary) values ('<domain>', 'italy', true), ('www.<domain>', 'italy', false);`
   - In the admin choose "Italy": fill in Settings, add homes, publish.
   - When it may appear in search engines: `update sites set is_live = true where id = 'italy';`
9. **Check on the real services**: send each form, receive both emails, invite an Editor, reset a password, upload a photograph from a phone, publish and hide a home, open `/robots.txt` and `/sitemap.xml`.

## Looking after it

- Backups: Supabase makes daily database copies on the paid plan. They don't include files, so keep the original photographs.
- Practise restoring a backup into a new project once before launch and once a year.
- Scheduled jobs: a failed run shows in the hosting log. Emails that couldn't be sent show on the enquiry with a "send again" button.

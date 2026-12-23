# Development

Needs Node.js 22 or newer and PostgreSQL 16 or newer.

## Local database

`npm run gateway` starts a small stand-in for Supabase on port 54321. It covers only what this project uses, runs against a normal local PostgreSQL with the real migrations and permissions, and catches emails instead of sending them. It exists because Supabase's own containers weren't available where the project was built. **It is for this computer only and is not a substitute for testing on a real Supabase project.** With Docker you can use `supabase start` instead and put its keys in `.env.local`.

```bash
createdb -h localhost -p 55432 -U postgres bp   # or set DEV_DATABASE_URL
cp .env.example .env.local
npm run gateway        # keep running
npm run db:reset       # rebuilds the LOCAL database; refuses any other
npm run seed:content   # launch texts and photographs
npm run seed:test      # sample homes marked TEST, and three accounts
npm run dev
```

The Italian website is at http://italy.localhost:3000/en/. Browsers know that address by themselves; for command-line tools send the header `Host: italy.localhost:3000` to `localhost:3000`. The seed commands load both countries.

Accounts from `seed:test`: `owner@example.test`, `editor@example.test` (Spain only) and `editor-italy@example.test` (Italy only), password `local-test-password-1`. Caught emails: http://127.0.0.1:54321/_dev/mail

## Checks

| Command | Checks |
|---|---|
| `npm run typecheck`, `npm run lint` | Types and code rules |
| `npm test` | Search, prices, validation, redirects, import |
| `npm run test:db` | Who can read and change what, in its own database `bp_test` |
| `npm run e2e:prepare && npm run e2e` | Rebuilds local data and the site, then tests it in a browser on desktop and phone sizes, including accessibility |

Run `e2e:prepare` before every full browser run: the tests switch on two-factor for the sample Owner.

## Conventions

- Read `AGENTS.md` first: this Next.js version differs from older ones.
- Changes to the database are new files in `supabase/migrations`. Never edit one that has been applied.
- A page that reads search parameters needs `export const dynamic = "force-dynamic"`.
- Every staff action starts with `requireStaff()` or `requireOwner()` and ends with `refresh(site)` when the public site changes.
- Sample data always starts with `TEST` and never loads into production.

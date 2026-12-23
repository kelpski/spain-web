# Buy Property

Public websites and one private admin panel for **Buy Property in Spain** and **Buy Property in Italy**. One codebase, one database, one admin panel; the domain decides which brand a visitor sees.

Next.js, TypeScript, Tailwind, Supabase (database, sign-in, files), Resend (email), Cloudflare Turnstile (spam protection), MapLibre (map).

| Document | For |
|---|---|
| [docs/setup.md](docs/setup.md) | Connecting real services and going live, step by step |
| [docs/migration.md](docs/migration.md) | Moving the current website: redirects, domain, email, rollback |
| [docs/checklist.md](docs/checklist.md) | What is done, what is tested, what waits for the owner |
| [docs/architecture.md](docs/architecture.md) | How it works: structure, data, permissions, brands, design system |
| [docs/development.md](docs/development.md) | Running and testing it on a computer |

```bash
npm install
cp .env.example .env.local   # then see docs/development.md
npm run dev                  # Spain: http://localhost:3000/en/   Italy: http://italy.localhost:3000/en/   admin: http://localhost:3000/admin/
```

## Design preview on GitHub Pages

The branch `gh-pages` holds a static copy of both public websites with sample homes. Turn it on in the repository under Settings, Pages: "Deploy from a branch", `gh-pages`, `/ (root)`. Spain: https://kelpski.github.io/spain-web/   Italy: https://kelpski.github.io/spain-web/italy/

Search, map and all pages work. **The admin panel and sending forms don't**: GitHub Pages only serves files, and those need the server and database described in [docs/setup.md](docs/setup.md).

To renew it, start the local gateway with sample data ([docs/development.md](docs/development.md)), run `npm run preview:build` and push the contents of `.preview/site` to `gh-pages`.

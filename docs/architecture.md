# Architecture

## 1. Overview

```mermaid
flowchart LR
  V[Visitor] --> P[src/proxy.ts<br/>domain → brand, redirects]
  S[Staff] --> P
  P --> W["Public pages /s/[site]/[lang]"]
  P --> A[Admin /admin]
  W -->|visitor key, read only| DB[(Supabase Postgres<br/>row level security)]
  A -->|staff member's own session| DB
  W --> E[/api/enquiries/]
  E -->|server key| DB
  E --> T[Turnstile]
  A --> ST[Supabase Storage]
  C[Hosting scheduler] --> CR[/api/cron/*/]
  CR --> DB
  CR --> R[Resend]
```

There is no separate backend. Public pages are rendered on the server and kept ready; saving in the admin refreshes the pages of that brand only (cache tag `site:<id>`). The browser never talks to the database: it holds no database key and the session cookie is unreadable to page scripts.

## 2. Repository

| Path | Contents |
|---|---|
| `src/proxy.ts` | Domain → brand, redirects and removed pages, staff session refresh |
| `src/app/s/[site]/[lang]/` | Public pages. Visitors see `/en/...`; `/s/[site]` is internal |
| `src/app/admin/` | Admin panel, its own root layout |
| `src/app/api/` | Enquiries, homes sent in, newsletter, consent, preview, search count, scheduled jobs |
| `src/brands/site` | The template both websites use |
| `src/brands/index.ts` | What differs per website: the country, its search description and its guides |
| `src/lib/geo` | The maps of both countries: regions, municipalities and districts |
| `src/components/{ui,shared,admin}` | Base controls, brand-neutral parts, admin parts |
| `src/lib/` | Data access, search, validation, email; `src/lib/admin/` holds every staff action |
| `supabase/` | Migrations, sign-in settings, email templates |
| `content/` | Launch texts and photographs, loaded once into the database |
| `scripts/` | Load content, sample data, first Owner |
| `tests/` | Unit, database security and browser tests; `tests/support` is the local stand-in for Supabase |

## 3. Supabase integration

| Client | Key | Used by | Can do |
|---|---|---|---|
| `lib/supabase/public.ts` | publishable | public pages | read published rows |
| `lib/supabase/server.ts` | publishable + staff session | admin | what that person's role allows |
| `lib/supabase/service.ts` | secret, `server-only` | enquiries, scheduled jobs, uploads, invitations | everything; each use checks the caller first |

Storage buckets: `media` (public, processed photographs), `uploads` (private, originals waiting to be processed, then deleted), `documents` (private agreements, one-minute links).

Photographs are re-encoded on the server, which strips location and camera data.

## 4. Data

```mermaid
erDiagram
  sites ||--o{ site_domains : has
  sites ||--o{ site_settings : has
  sites ||--o{ regions : has
  regions ||--o{ areas : contains
  sites ||--o{ properties : lists
  areas ||--o{ properties : locates
  properties ||--|| property_private : "confidential part"
  properties ||--o{ property_photos : shows
  properties ||--o{ property_media : "plans, video, links"
  properties }o--o{ features : has
  properties }o--o{ lifestyles : "belongs to"
  agencies ||--o{ property_private : supplies
  agencies ||--o{ agency_contacts : has
  agencies ||--o{ agency_documents : has
  contacts ||--o{ enquiries : sends
  properties |o--o{ enquiries : about
  enquiries ||--o{ activities : history
  enquiries ||--o{ reminders : plans
  enquiries ||--o{ introductions : "passed to"
  agencies ||--o{ introductions : receives
  enquiries ||--o{ email_jobs : queues
  contacts ||--o{ consent_records : gives
  contacts |o--o{ deals : client
  properties |o--o{ deals : sold
  agencies |o--o{ deals : partner
  deals ||--|| deal_financials : "price, share, payment"
  sites ||--o{ pages : has
  pages ||--o{ content_revisions : "earlier versions"
  sites ||--o{ guides : has
  sites ||--o{ redirects : has
  profiles ||--o{ user_site_access : "may edit"
```

Rules that must never be broken live in the database, not only in forms: what a home needs before it can be public, separate storage of the exact address, asking price, agency and notes, legal guides needing a named reviewer, links between brands being refused, automatic reference numbers, history that can't be edited.

`translations` and the `[lang]` address part are ready for more languages; a language appears only when listed in `sites.published_locales`. Latvian is planned next.

## 5. Keeping the brands apart

1. The domain is looked up in `site_domains`. An unknown domain gets nothing.
2. Every query filters by brand, and every brand's cached pages have their own tag.
3. Database checks refuse a home, area, photograph or lifestyle from another brand.
4. Each brand has its own components, settings, sitemap, robots file and metadata.
5. Pages of Spain return "not found" on the Italian domain (covered by tests).

Each brand also has its own words: property types, conditions, features and extra fields come from `vocabulary(site)` in `src/lib/options.ts`, page texts from `schemasFor(site)`. A field that belongs to one country never appears on the other's website or forms.

### Italy: regions and areas

On the Spanish website the regions are the provinces, with the Balearic Islands split into Mallorca, Menorca and Ibiza; its areas are municipalities, or districts in Barcelona and Madrid. Boundaries come from es-atlas (Instituto Geográfico Nacional), bcn-geodata and click_that_hood, credited on the site. Parts of one municipality, such as Illetas or Portals Nous, are drawn approximately.

On the Italian website all 20 regions exist from the start and are drawn from open boundary data (openpolis, ISTAT, CC BY 4.0, credited on the site). Staff decide in **Admin, Regions and areas** which regions have homes; the others stay pale on the map. The first region in the list is the main one. An area is a list of municipalities, so the server can draw its outline: `scripts` or code are never needed for a new region or area. Shapes are in `src/lib/geo/italy*`.

To add a brand: a row in `sites` and `site_domains`, a folder in `src/brands`, its content.

## 6. Sign-in and permissions

Accounts exist by invitation only.

| | Visitor | Editor | Owner without two-factor | Owner |
|---|---|---|---|---|
| Published pages and homes | read | read | read | read |
| Homes, areas, guides, texts, photographs, redirects | | edit, own brands | | edit |
| Confidential part of a home | | edit, own brands | | edit |
| Agencies | | names only, to choose one | | edit |
| Enquiries, contacts, deals, money, documents | | | | edit |
| Users, settings, analytics, exports | | | | edit |

These limits are row level security policies, so they hold even if a page had a mistake. The Owner's rights start only after the two-factor step. Closing an account takes effect on the next click.

## 7. Design system

| | |
|---|---|
| Shared | The Spanish and Italian websites use the same colours, type and shapes; both use one template (`src/brands/site`), so a change of design reaches both. Places, homes, photographs, texts, kinds of home and running costs differ |
| Navy | `#1F223E`: headings, dark bands, footer, the search sentence |
| Crimson | `#A71C22`: main buttons and the thing that is chosen, nothing else |
| Surfaces | `#FFFFFF`, light grey `#F4F4F6` |
| Text | `#1F223E`, secondary `#555454` |
| Type | Ysabeau for headings and place names, Hanken Grotesk for the rest, stored with the site |
| Shape | Square photographs and boxes, round-ended buttons, practically no shadows. The admin panel keeps 10 px corners |
| Width | 1440 px at most |
| Motion | 150–600 ms, only in answer to an action, off with "reduce motion" |

Tokens are in `src/app/globals.css`. Target: WCAG 2.2 AA; touch targets of at least 44 px on phones.

## 8. Components

- **Base** (`ui`): button, field with label, hint and error, dialog and sheet.
- **Shared**: photograph, enquiry form, filters, gallery, property actions, map, consent, breadcrumbs.
- **Spain**: header, footer, search bar, property card, page sections.
- **Italy**: header, footer, two-level map, the filtered list of homes on the homepage, newsletter, "Sell my property", page sections; `italy.css` holds what only this brand has.
- **Admin**: navigation, record form, page editor, photo manager, importer, board, charts, confirm buttons, messages.

### Languages

Both websites are published in English, Spanish, French and Russian (`sites.published_locales`). The Spanish starting texts are in `src/lib/i18n/words-spain.ts`. Addresses differ only in the first part, `/en/` or `/ru/`.

- **English is the key.** Code writes `_("Show more homes")`, or `_.n("{n} home|{n} homes", n)` for numbers: `c._` on the server, `useSay()` in the browser. The translations are in `src/lib/i18n/words-ui.ts` (sent to the browser), `words-pages.ts` and `words-content.ts` (server only). `tests/unit/italy.test.ts` fails when one is missing.
- **Content from the admin** is translated in Admin, Translations (table `translations`, one row per item and language). The standard texts have translations already; a text changed by staff shows in English until it is translated.
- Blog drafts, legal pages and the contact person's role stay in English.

### Homes sent in and the newsletter

- "Sell my property" saves a row in `property_submissions` and up to 12 photographs in the private `uploads` storage. Only the Owner sees them. **Accept** makes a draft property with cleaned photographs; it still needs an area, agency, energy class and permission before it can be published. Decided ones are deleted after 60 days.
- The newsletter needs a click in a confirmation email. The daily job writes at most once a week to each subscriber, and only when homes were published since the last email. Every email has a link to stop.

## 9. Enquiries

The form checks the fields, then the server checks again, verifies Turnstile, limits repeats and saves contact, enquiry, consent and two emails in one database step. Emails are sent straight after. If the email service is down the enquiry is still safe and the scheduled job tries again. Sending the same form twice creates one enquiry.

## 10. Choices worth knowing

- **Analytics**: the admin shows real figures from the business (enquiries, sources, stages, commission). Visitor statistics stay in Plausible and are linked.
- **Search** runs on the server with ordinary addresses, so a search can be shared and works without scripts.
- **Map** data loads only when a visitor opens the map.
- **Exact addresses** are never public. The map shows the approximate point chosen in the editor.

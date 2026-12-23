# Project checklist

Last updated 23 December 2026. "Tested" means tested automatically on the build machine, in a real browser on desktop and phone sizes, **against a local stand-in for Supabase and the email service**. Nothing has been connected to a real account yet.

## Built and tested

- [x] Public pages: home, search with filters and map, property, Barcelona, Madrid and Mallorca with 17 areas, how it works, guides, sell, about, contact, legal pages
- [x] Search: every filter works, results can be shared by link, saved homes stay on the visitor's device
- [x] Enquiries: property, contact, seller and requirements forms; confirmation to the visitor and notice to the owner; repeats and robots refused; nothing lost when email is down
- [x] Consent: no outside service loads before the visitor agrees
- [x] Admin: overview, homes, enquiries as table and board, contacts, agencies, deals, regions and areas, guides, page texts, questions, lifestyles, media, analytics, redirects, users, settings
- [x] Homes: automatic saving, "still needed" list, photographs, publish, reserve, sell, hide, duplicate, delete and restore, import from a spreadsheet
- [x] Page texts: draft, preview, publish, earlier versions
- [x] Two-factor for the Owner; Editors kept away from clients and money, checked in the database itself
- [x] Personal data: export and erase one person, retention period
- [x] All 89 old addresses redirect or answer "removed"
- [x] Accessibility: automatic WCAG 2.2 AA check without findings on public and admin pages
- [x] Spanish website on the same template as the Italian one: map of Spain, one filter, four languages, newsletter, "Sell my property", land and practical details
- [ ] Russian, French and Spanish texts of the Spanish website read by fluent speakers
- [x] Italian website: map of Italy with regions and areas, one filter for place, price, rooms and amenities, all homes with "show more", four languages, newsletter, "Sell my property", homes with Italian details, guides, all forms; no Spanish content
- [x] Italian admin: switch regions on and off, choose the main region, areas made of towns, Italian fields, photograph licences, import; an editor for one country sees nothing of the other

## Built, needs a real account to confirm

- [ ] Supabase project: migrations, sign-in emails, storage, permissions
- [ ] Resend: real delivery, and that messages don't land in spam
- [ ] Turnstile with real keys
- [ ] Scheduled jobs on the hosting
- [ ] Plausible (optional)
- [ ] Detailed background map. Recommended now that Barcelona and Madrid are included: without one, the city maps show only homes and district names, no streets

## Not done

- [ ] Error monitoring service (needs an account)
- [ ] Domain move, see [migration.md](migration.md)
- [ ] Speed measured on the real hosting with real photographs
- [ ] A check with a screen reader by a person
- [ ] Latvian (the structure is ready)

## Waiting for the owner

- [ ] Hosting, Supabase, Resend and Cloudflare accounts, in the business's name
- [ ] Access to the domain, DNS, current hosting and Search Console
- [x] Phone and WhatsApp: +371 2827 2328, confirmed by the owner
- [x] Contact person: name, role, short text, photograph
- [ ] Company details: legal name, registration, address, VAT number
- [ ] 10–15 real homes with prices, energy ratings, photographs and the agencies' written permission
- [ ] Lawyer checks the privacy policy, cookie policy, terms and the three guides on buying, costs and taxes (`content/spain-reviewed.ts`). They are written, in English, and unpublished on the live website until then; translate them after approval
- [ ] Review by a Spanish lawyer or tax adviser of three guides: buying process, costs, taxes. The system won't publish them without a reviewer's name
- [ ] Italy: domain name confirmed; contact person with photograph; social accounts; partner agencies; whether the company details are the same
- [ ] Italy: 10–15 real homes with energy certificates, and review of the three draft guides by an Italian adviser
- [ ] Italy: Russian, French and Spanish texts read by a native speaker; addresses of the social accounts in Settings
- [ ] How long to keep enquiries
- [ ] Better launch photographs. The present ones are free ones from Flickr, only 1024 pixels wide, so they look soft on large screens

## Acceptance before launch

- [ ] Every item in step 9 of [setup.md](setup.md)
- [ ] The owner has added a home and answered an enquiry from a phone, without help
- [ ] No text, home or photograph marked TEST on the live site
- [ ] A backup has been restored once
- [ ] The rollback values are written down

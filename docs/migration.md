# Moving the current website

**No domain or email change has been made. Each step in "Moving day" needs the owner's go-ahead.**

## Old addresses

All 89 addresses in the current site's map (read 22 December 2026) are covered and tested: pages with an equivalent redirect in one step (301), homes and countries no longer offered answer "removed" (410). Old Russian, French, Chinese, Arabic, Swedish, Serbian and Turkish addresses lead to the English version. They can be changed in Admin, Redirects.

Before moving, compare with Search Console (Pages, and Links) for addresses that aren't in the site map.

## Two weeks before

- [ ] Access: domain registrar, DNS, current hosting, mailbox, Search Console, Analytics.
- [ ] Export the full DNS zone and keep the file.
- [ ] Copy the current website: files, database, photographs.
- [ ] Write down where `info@buypropertyinspain.eu` is hosted. If email and website share one hosting account, **that account must stay open** or the mailbox has to be moved first.
- [ ] Staging copy reviewed by the owner on a computer and a phone.
- [ ] Legal texts, company details and photo permissions in place.

## Email must keep working

| Record | Action |
|---|---|
| `MX` | Don't touch |
| Existing `SPF` (`TXT` on the root) | Don't touch. A domain may have only one |
| Existing `DKIM` | Don't touch |
| `DMARC` | Keep. If there is none, start with `v=DMARC1; p=none` and a report address |
| Resend records | Add exactly as Resend shows, on its own subdomain (such as `send`) |
| `mail`, `webmail`, `autodiscover` | Don't touch |

Move only the website's records, not the nameservers. Moving nameservers means recreating every record above.

## Moving day

1. A day earlier: lower the lifetime (TTL) of the root and `www` records to 300 seconds.
2. Take a last copy of the old site and check that it has no new enquiries left to handle.
3. Add both addresses to the hosting project and set production settings, `DEFAULT_SITE` empty.
4. **With approval**: point the root and `www` records to the new hosting.
5. Check within the hour: the padlock, the home page, ten old addresses, `/robots.txt`, `/sitemap.xml`, one real enquiry with both emails, and an email sent to and from `info@`.
6. Search Console: submit the new site map and inspect the home page and an area page.

## If something goes wrong

- **Page fault after an update**: in the hosting panel, return to the previous deployment (under a minute). Database changes don't go back with it, so migrations only add; removals wait for a later release.
- **The whole move**: put the saved root and `www` values back. With a 300-second lifetime most visitors are back on the old site within minutes. Export enquiries received in between from Admin, Enquiries.
- **Wrong or deleted data**: page texts have earlier versions; homes stay in the recycle bin for 30 days; anything else comes from a Supabase backup, restored to a new project first.

Keep the old hosting for at least 60 days.

## Afterwards

- Daily for a week, then weekly: Search Console "Not found", sent emails, hosting log. Add missing redirects.
- After two quiet weeks raise the TTL again.
- Some movement in search positions during the first weeks is normal, more so because pages for Greece and Portugal were removed.

# Contact page

`/contact` ([page.tsx](../../src/app/contact/page.tsx), [ContactForm.tsx](../../src/app/contact/ContactForm.tsx), styles in [Contact.module.css](../../src/app/contact/Contact.module.css)); Figma "Calendar" → **"Contact"** (`448:3139`, restyled 2026-11-29).

## Layout
- One section under the header, 32px + 50px down, 42px gutters (24px on phones). From 1024px two columns, space-between; below that they stack.
- **Left:** "Contact" (`<h1>`, Newsreader 300 42/48), two lines of copy (Newsreader 300 24/32, 497px wide), then the e-mail address as a `mailto:` link (Newsreader 400 22, +4% tracking).
- **Right:** the form, 620px wide, fields 40px apart. Each is an 18px Newsreader label over a 50px writing space closed by a `#9F8080` hairline (oxblood on focus); the message field is 220px tall overall. "Send" is the blush button from the header (oxblood on `#E4B6D1`, colours swap on hover).
- `SiteFooter flush` straight after.

## Sending a message
[ContactForm.tsx](../../src/app/contact/ContactForm.tsx) is a plain `<form>` posting to the server action [`sendContactMessage`](../../src/app/actions/contact.ts) (`useActionState`, like the newsletter), so it also works before hydration / without JS. "Share your space" requests from [where-art-happens.md](where-art-happens.md) arrive this way too.

1. **Validate** name (≤200 chars), e-mail (loose format check, ≤254) and message (≤5000). Errors show inline under each field (meta 15px, oxblood, the field's line turns oxblood) and the typed values are kept. A filled honeypot field (`company`) gets a fake success and nothing is saved.
2. **Store** the message in `contact_messages`. This row is the record. If the insert fails, the visitor sees "Something went wrong" and nothing else happens.
3. **E-mail** it as plain text via [Resend](https://resend.com) (REST API, `RESEND_API_KEY`, Vercel Marketplace integration) to `CONTACT_TO_EMAIL` (default joyoflittlething@gmail.com), with **Reply-To set to the visitor**, so replying in Gmail answers them. On success `emailed_at` is set. If sending fails (no key, Resend error), the failure is logged, `emailed_at` stays null and the visitor still gets the thank-you.
4. **Thank-you**: "Thank you — we'll be in touch soon." replaces the form, and the GA event `contact_submit` is sent ([analytics.md](../references/analytics.md)).

**Reading messages:** check the inbox, or query `contact_messages` in Retool / `npm run db:studio`. Rows where `emailed_at IS NULL` were never e-mailed.

**Sender:** `contact@thebigartcalendar.com` (the domain comes from `RESEND_EMAIL_DOMAIN`; override the whole address with `CONTACT_FROM_EMAIL`). If the domain ever becomes unverified (DNS records removed), Resend refuses every send with a 403 and messages are only stored.

**Resend setup** (2026-11-29): Vercel Marketplace integration "Resend email", Free plan, team `anushka-s-projects15`, connected to production, preview and development. Domain `thebigartcalendar.com`, region `eu-west-1`. The domain is verified by three DNS records at Imena.ua (the domain's DNS host, see [domain-setup.md](../references/domain-setup.md)). Copy the exact values from the Resend dashboard (Vercel → Integrations → Resend → open in Resend → Domains):

| Type | Name | Value |
|---|---|---|
| TXT | `resend._domainkey` | the DKIM key `p=MIGf…` |
| CNAME | `send` | `send.forge.rmta.net` |
| CNAME | `rsend` | `rsend-euw1.forge.rmta.net` |

These don't touch the existing MX (mail.imena.com.ua) or the Search Console TXT record. **Added and verified 2026-11-29**; a test message from the form was delivered to joyoflittlething@gmail.com.

**Env vars** (set on Vercel by the integration): `RESEND_API_KEY`, `RESEND_EMAIL_DOMAIN`; optional `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL`. Locally, put `RESEND_API_KEY` in `.env.local`. Don't run `vercel env pull` straight into `.env.local`: it overwrites the file (AGENTS.md landmines). Pull to another file (`vercel env pull /tmp/x.env`) and copy the line.

The table was created by hand on 2026-11-29, not with `db:push` (which can overreach, see AGENTS.md landmines):

```sql
CREATE TABLE IF NOT EXISTS contact_messages (
  id serial PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL,
  emailed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
```

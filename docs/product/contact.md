# Contact page

`/contact` ([page.tsx](../../src/app/contact/page.tsx), [ContactForm.tsx](../../src/app/contact/ContactForm.tsx), styles in [Contact.module.css](../../src/app/contact/Contact.module.css)); Figma "Calendar" → **"Contact"** (`448:3139`, restyled 2026-11-29).

## Layout
- One section under the header, 32px + 50px down, 42px gutters (24px on phones). From 1024px two columns, space-between; below that they stack.
- **Left:** "Contact" (`<h1>`, Newsreader 300 42/48), two lines of copy (Newsreader 300 24/32, 497px wide), then the e-mail address as a `mailto:` link (Newsreader 400 22, +4% tracking).
- **Right:** the form, 620px wide, fields 40px apart. Each is an 18px Newsreader label over a 50px writing space closed by a `#9F8080` hairline (oxblood on focus); the message field is 220px tall overall. "Send" is the blush button from the header (oxblood on `#E4B6D1`, colours swap on hover).
- `SiteFooter flush` straight after.

## ⚠️ The form doesn't send anything yet
`handleSubmit` only shows "Thank you — we'll be in touch soon." Nothing is stored or e-mailed. People who write in (including "Share your space" from [where-art-happens.md](where-art-happens.md)) are lost, so the e-mail address on the page is the only working channel. To fix this, either store messages in a table, as the newsletter does (that needs a hand-made table: see the db:push landmine in AGENTS.md), or send them with an e-mail provider.

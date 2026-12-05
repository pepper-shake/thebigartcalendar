# Waiting list

`/waiting-list` ([page.tsx](../../src/app/waiting-list/page.tsx), [WaitlistForm.tsx](../../src/app/waiting-list/WaitlistForm.tsx), styles in [WaitingList.module.css](../../src/app/waiting-list/WaitingList.module.css)); Figma "Calendar" → **"Waiting list — Desktop"** (`518:9263`). Collects sign-ups for the coming community features (see who's going, go together, monthly challenges, "made here" walls), starting in Portugal. No accounts exist yet, so this is a sign-up list, not an auth surface ([SECURITY.md](../SECURITY.md)).

## Layout
- Page background `#FAF9F3` (lighter than the site's `--page`), so the `#F2EFE4` fields, chips and cards stand out. Oxblood `#5A1F2E` text, muted `rgb(90 31 46 / .62)`, hairlines `rgb(90 31 46 / .18)`.
- **Hero + form** (centred): "Make art with people, not alone" (`<h1>`, Newsreader 400 52/52, −2%; 36px on phones), a 680px subline (Geist 400 18/26, muted), then, 42px below, the 430px form, groups 24px apart:
  - **Email address**: label (Geist 10/16) and input (Geist 14/24, `#977279` placeholder) in one `#F2EFE4` field, 12px padding; an oxblood outline on focus.
  - **Your city**: radio buttons styled as chips (Geist 14, 12/14px padding) — Lisbon (default), Porto, Somewhere else. Selected = oxblood with cream text.
  - **What do you love making? (optional)**: the same chips as checkboxes — Drawing, Painting, Ceramics, Printmaking, Just curious.
  - **Consent checkbox** (Figma "Checkbox" `518:9141`): an 18px oxblood box with a cream tick ([`public/waiting-list/check.svg`](../../public/waiting-list/check.svg), from Figma) and the muted 14px label ("Email me when it opens, and with occasional news about it"; Figma dropped "Unsubscribe anytime" on 2026-12-05, and the unsubscribe link goes in each e-mail instead). **Required** and unchecked by default (GDPR: no pre-ticked consent).
  - **Join the waiting list**: full-width oxblood button with cream text; on hover it turns blush with oxblood text.
- **What's coming**: 44px heading, 28px gap, four `#F2EFE4` cards (4px radius, 24px padding; Newsreader 400 28/34 title, Geist 15/23 text), 16px apart — one column on phones, two from 640px, four from 1024px.
- **Why join early**: hairlines above and below, 48px padding; heading in a 420px column beside three numbered perks (Newsreader 300 28 muted numbers, Geist 500 18 titles, Geist 400 16/24 muted text) from 1024px, stacked below.
- **Questions**: four Q&As (`<dl>`), each 18px top/bottom padding with a hairline below. Also emitted as `FAQPage` JSON-LD.
- `SiteFooter flush` straight after. Gutters 24px on phones, 42px from 768px, 64px from 1024px (Figma's 1312px content at 1440).

**Deviations from Figma:** the olive "December challenge" strip is not built (it would be a site-wide element). The frame's Log in / Join header became the site-wide header on 2026-12-05 (PR #153), minus Log in (no public auth at launch); its Join button links here. The footer is the existing `SiteFooter`. Typos fixed: "Email adress", "Somewhere elese". It is linked from the site header's Join button and the "Join as a founding member" buttons on the homepage and on `/calendar` (under the page title, Figma `503:6792`: blush `.cta-blush` button, 14px to "See who's going and find people to make art with." in Geist 14 ink-muted; wraps under the button on phones), and is in the sitemap.

## Sign-ups
A plain `<form>` posting to the server action [`joinWaitlist`](../../src/app/actions/waitlist.ts) (`useActionState`), so it works before hydration. It lower-cases the e-mail, validates the city and interests against [`src/lib/waitlist.ts`](../../src/lib/waitlist.ts), requires the consent box, treats a filled honeypot (`company`) as a silent success, and upserts into `waitlist_signups` (a repeat updates city, interests and `updated_at`; the answer is the same either way, so the form can't probe for addresses). On success the page switches to the **success view** (below) and the GA event `waitlist_signup` is sent. Errors show above the button and keep what was typed. **Nothing is e-mailed yet**: when it opens, send from the table (same provider rules as the newsletter: unsubscribe link).

## Success view
Figma **"Waiting list — Success"** (`523:9680`). [`WaitlistHero.tsx`](../../src/app/waiting-list/WaitlistHero.tsx) owns the form state. After a successful sign-up it replaces the hero with:
- "You're on the list" (same `<h1>` style) and a Geist 18/26 muted subline. Figma's subline is the placeholder "text"; the copy (2026-12-05) is: "Thank you for joining! We're starting small in Lisbon, and you'll be the first to hear when your spot is ready — and when the first sketch walk is on."
- A collage of five 120×140 photos in 4px white frames (Figma "Card" `484:5492`), overlapping and tilted (171.95° mirrored, 0°, 7.03°, −2.29°, 8.05°) in a 404×156 box. It is scaled to 80% under 480px. The files are [`public/waiting-list/photo-1…5.png`](../../public/waiting-list/), exported from Figma and served through `next/image`. The collage is the shared [`PhotoCollage`](../../src/components/shared/PhotoCollage.tsx), also used in the homepage hero.
- "Meanwhile, browse events", an oxblood button with a blush label linking to `/calendar`. On hover the colours swap.

The three sections below are hidden (`.main:has(.success)`), so the footer follows, as in Figma. The page scrolls to the top and focus moves to the new heading. Without JS, the server action re-renders the page with the same view.

To read the list, query the table in Retool or `npm run db:studio`.

The table was created by hand in prod Neon on 2026-12-05, not with `db:push` (which can overreach, see AGENTS.md landmines):

```sql
CREATE TABLE IF NOT EXISTS waitlist_signups (
  email text PRIMARY KEY,
  city text NOT NULL,
  interests text[] NOT NULL DEFAULT '{}',
  consent_text text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);
```

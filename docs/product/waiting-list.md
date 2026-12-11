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

**Deviations from Figma:** the olive "December challenge" strip is not built (it would be a site-wide element). The frame's Log in / Join header became the site-wide header on 2026-12-05 (PR #153), minus Log in (no public auth at launch); its Join button links here. The footer is the existing `SiteFooter`. Typos fixed: "Email adress", "Somewhere elese". It is linked from the site header's Join button, the "Join as a founding member" buttons on the homepage, `/places` and `/calendar` (under the calendar's page title, Figma `503:6792`) and the "I'm going" button on medium/large event cards ([`CardType`](../../src/components/events/CardType.tsx)), and is in the sitemap.

## Sign-ups
A plain `<form>` posting to the server action [`joinWaitlist`](../../src/app/actions/waitlist.ts) (`useActionState`), so it works before hydration. It lower-cases the e-mail, validates the city and interests against [`src/lib/waitlist.ts`](../../src/lib/waitlist.ts), requires the consent box, treats a filled honeypot (`company`) as a silent success, and upserts into `waitlist_signups` (a repeat updates city, interests and `updated_at`; the answer is the same either way, so the form can't probe for addresses). On success the page switches to the **success view** (below) and the GA event `waitlist_signup` is sent. Errors show above the button and keep what was typed. **Nothing is e-mailed yet**: when it opens, send from the table (same provider rules as the newsletter: unsubscribe link).

## Success view
Figma **"Waiting list — Success"** (`523:9680`). [`WaitlistHero.tsx`](../../src/app/waiting-list/WaitlistHero.tsx) owns the form state. After a successful sign-up it replaces the hero with:
- "You're on the list" (same `<h1>` style) and a Geist 18/26 muted subline. Figma's subline is the placeholder "text"; the copy (2026-12-05) is: "Thank you for joining! We're starting small in Lisbon, and you'll be the first to hear when your spot is ready — and when the first sketch walk is on."
- A collage of five 120×140 photos in 4px white frames (Figma "Card" `484:5492`), overlapping and tilted (171.95° mirrored, 0°, 7.03°, −2.29°, 8.05°) in a 404×156 box. It is scaled to 80% under 480px. The files are [`public/waiting-list/photo-1…5.png`](../../public/waiting-list/), exported from Figma and served through `next/image`. The collage is the shared [`PhotoCollage`](../../src/components/shared/PhotoCollage.tsx), also used in the homepage hero.
- "Meanwhile, browse events", an oxblood button with a blush label linking to `/calendar`. On hover the colours swap.

The three sections below are hidden (`.main:has(.success)`), so the footer follows, as in Figma. The page scrolls to the top and focus moves to the new heading. Without JS, the server action re-renders the page with the same view.

## "I'm going" pop-up
Figma **"Waiting list — 'I'm going' pop-up"** (`529:12172`). The event page's "I'm going" button ([`ImGoingButton.tsx`](../../src/components/events/ImGoingButton.tsx), rendered by `EventDetail`) opens a modal that signs you up for **that event**. Before hydration, or without JS, the button is a plain link to `/waiting-list`.
- **Layout:** a Base UI `Dialog` over an oxblood 45% backdrop. The card is cream `#F2EFE4`, 560px wide (full width minus 16px a side on phones), 8px corners, 36px padding (24px on phones), 18px between rows.
- **Rows:**
  - The event and its short date ("Wheel-throwing for beginners · Sat 5 Dec", Geist 13 muted) and a ✕ close button. Multi-day events show "Sat 5 Dec – Sun 6 Dec", or "Until Mon 29 Mar 2027" once they've started (`popupDate` in `EventDetail`). The body text says "who's going to this <type>" (workshop, exhibition, art fair…) rather than always "workshop".
  - "Going with others is almost here" (Newsreader 400 40/46; 32/38 on phones) and the Geist 16/25 muted text.
  - The Email field: a Geist Medium 14 label over a white field with a hairline border, oxblood on focus. Focus lands here when the pop-up opens.
  - The consent checkbox, "Email me when it opens. Unsubscribe anytime." (required, unticked).
  - A full-width oxblood "Join the waiting list" button (Geist Medium 15, blush on hover).
  - "Just book on the organiser's site ↗" (the same booking URL as the panel's primary button; hidden when there is none).
- **Thank-you (not in Figma):** after a sign-up the pop-up shows "You're on the list" in the heading style, then "We'll e-mail you when it opens and tell you who's going to this workshop." and the booking link. Reopening the pop-up starts a fresh form.
- **What's stored:** the same `joinWaitlist` action, with two hidden fields. `event` is the event's slug and `city` comes from the event's city (Lisbon / Porto, else `elsewhere`). The slug is added to `event_slugs`. A new row gets the event's city, no interests and the pop-up's consent wording (`WAITLIST_EVENT_CONSENT`). An existing row only gains the slug, so the city and interests chosen on `/waiting-list` are kept.
- **Analytics:** `im_going_open` when the pop-up opens, `im_going_typed` on the first keystroke, then `waitlist_signup` with `from=event` on success. Drop-off (since 2026-12-11): `im_going_close` and `im_going_book_click` with the `stage` reached, and `im_going_error` for a blocked submit. See [analytics.md](../references/analytics.md).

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
-- "I'm going" pop-up: the events each person said they're going to.
ALTER TABLE waitlist_signups ADD COLUMN IF NOT EXISTS event_slugs text[] NOT NULL DEFAULT '{}';
```

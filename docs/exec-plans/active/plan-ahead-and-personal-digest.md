# Plan ahead + personal digest — active plan

**Goal:** turn the site's promise ("plan ahead, never miss an event") into things people come back to and sign up for: an announcement bar, "this weekend" and "your year in art" pages, a personalised digest by e-mail, and "Art 101" guides.

**Inspiration (2026-12-10):** chani.com/chart. It works as a free personal result traded for an e-mail. It has three time scales: today, this year and a birth chart. It has a rotating announcement bar and playful copy. We copy the *mechanics*, not the look or wording.

**Constraints that shape this plan**
- **SEO-first:** every public page (weekend, year, guides) is server-rendered and indexable. Only the *personalised* digest sits behind an e-mail, and its pages are `noindex`.
- **No public auth:** "personal" means a preferences row plus a secret link in an e-mail, not an account ([SECURITY.md](../../SECURITY.md)).
- **GDPR:** consent boxes are **never pre-ticked** (CHANI pre-ticks theirs; we don't). Double opt-in before the first digest, and an unsubscribe link in every e-mail.
- **Portugal-only mode:** new pages use `REGION` / `REGION_ADJECTIVE` from [src/lib/site.ts](../../../src/lib/site.ts) and read through `getAllEvents()`, so they follow the flag ([portugal-only-mode.md](../../product/portugal-only-mode.md)). The cities are Lisbon and Porto for now.
- **Neon compute:** new pages use the hourly data cache, not `force-dynamic` (PR #109).

## Phases

### 1. Announcement bar (quick win)
A thin band at the top of the site, cycling through 2–3 short links, e.g. "This weekend in Lisbon →", "Your 2027 in art →", "Christmas workshops →".
Spec: [product/announcement-bar.md](../../product/announcement-bar.md).
- [x] Built without a Figma frame (2026-12-11), from the site's colours and type: oxblood band, one message at a time, crossfading.
- [x] `AnnouncementBar` client component in `src/components/layout/`, messages from `src/lib/announcements.ts` (seasonal ones with an `until` date). Every message is in the HTML. Rotation pauses on hover or focus and is off for reduced motion.
- [x] GA event `announcement_click` with the message id.
- [x] Docs: [design/style.md](../../design/style.md) and the product note.

### 2. "This weekend" pages (the "today" scale: a reason to return weekly)
Spec: [product/this-weekend.md](../../product/this-weekend.md).
- [x] Route `/cities/[city]/this-weekend`: events on this Sat–Sun, using `weekendDays()` from [src/lib/heroBadges.ts](../../../src/lib/heroBadges.ts). Grouped as Saturday, Sunday (one-off events), "Opening this weekend", "Last chance" and "On all weekend".
- [x] `ItemList` JSON-LD, canonical URL, sitemap and `llms.txt` entries. Title: "Art in Lisbon this weekend".
- [x] Linked from the city page ("What's on this weekend →"), the header ("Weekend" in the bar, "This weekend" in the full menu, both to Lisbon) and the footer (Lisbon and Porto).
- [x] City switcher chips on the page.
- [x] A "This weekend in Lisbon →" button on the calendar page, before Join (2026-12-11).
- [x] Linked from the announcement bar (no Figma design) and the homepage, where "Art events this weekend" (Figma `523:9895`) replaces Editor's choice whenever anything is on (2026-12-11).
- [x] Empty state: "Quiet weekend. Here's what's on next week", with events starting in the 7 days after.

### 3. "Your year in art" public pages (the "this year" scale: plan travel and book early)
- [ ] Route `/cities/[city]/2027` (and a region-wide `/2027`), with a month-by-month list of the big things: fairs, major exhibitions (long runs, featured venues), workshops series, plus "book early" and "closing soon" markers.
- [ ] A curation hook for "highlights": either a `featured` flag (curation column, protected from the scraper like `status`) or rules (fairs + exhibitions longer than 4 weeks). Decide before building.
- [ ] SEO: "Lisbon art calendar 2027". Link it from the blog and the announcement bar.

### 4. Personalised "Your art year" digest (the "birth chart": a personal result for an e-mail)
A short, playful form gives a personal result page and the option of a weekly or monthly e-mail.
- [ ] **Form** (`/your-art-year`): city (chips, like the waiting list), what you love (exhibitions, workshops, fairs, performances, auctions), how often (weekly / monthly), an e-mail and an **unticked** consent box. Same plain-`<form>` + server action + honeypot pattern as [waiting-list.md](../../product/waiting-list.md).
- [ ] **Instant result:** after submitting, show the personal list straight away (e.g. "Your 2027: 14 events in Lisbon, 3 fairs to book early"). That's the reward, before they confirm the e-mail.
- [ ] **Storage:** a `digest_subscribers` table (e-mail, city, types, frequency, consent text, `confirm_token`, `confirmed_at`, `unsubscribe_token`, timestamps). Create it **by hand with SQL** like `waitlist_signups`, not `db:push` (landmine in AGENTS.md), and document the SQL in the product doc.
- [ ] **Double opt-in** via Resend (already set up for contact, see [contact.md](../../product/contact.md)): the confirm e-mail links to `/your-art-year/confirm?token=…`.
- [ ] **Personal page:** `/your-art-year/[token]` is `noindex`, regenerated from preferences, and shows the upcoming events. The link *is* the access, so use long random tokens, never e-mail addresses in URLs.
- [ ] **Sending:** a scheduled job (GitHub Actions like the scraper, or Vercel Schedules) renders and sends the digest per frequency, with an unsubscribe link and `List-Unsubscribe` header. Check the Resend Free plan limit (100/day, 3,000/month) against the list size.
- [ ] Decide how it relates to `newsletter_subscribers` and `waitlist_signups`. Probably offer an import with fresh consent, never auto-enrol.
- [ ] Analytics: `digest_signup`, `digest_confirmed`, `digest_unsubscribe`.
- [ ] Docs: `docs/product/digest.md`, SECURITY.md (new personal data and token links), db-schema snapshot.

### 5. "Art 101" guides (the "Astro 101" scale: SEO and trust)
Evergreen explainers as blog posts, linked from event pages of the matching type:
- [ ] "What is an art fair (and how to visit one without buying)"
- [ ] "Biennials explained"
- [ ] "How to go to a gallery opening"
- [ ] "Your first art auction"
- [ ] "Choosing a beginner workshop: ceramics, printmaking, drawing"
- [ ] A `/guides` index (or a blog tag) and a link from each type hub (`/art-fairs`, `/auctions`, …).

### 6. Copy and tone pass
- [ ] Playful microcopy on forms and empty states ("Send me openings, not spam", "Quiet weekend…"), in our own voice.

## Suggested order
1 → 2 → 3 → 4 → 5, with 6 woven through. The bar and weekend pages are small and feed traffic to the rest. The year pages give the digest something to point at. The digest is the biggest piece (new table, e-mail sending, scheduling). The guides can be written any time, alongside the others.

## Open questions
- **Open calls:** the CHANI-style "deadlines to plan around" idea needs open calls/competitions, but `EventType` has no such type and events have no deadline field. Add an `open_call` type plus a `deadline` column (new sources needed), or leave it for later?
- ~~**URL shape**~~: resolved 2026-12-11, nested under the city (`/cities/lisbon/this-weekend`).
- **Highlights for the year pages:** a curated `featured` flag or rules?
- **Digest vs existing lists:** merge with the newsletter or keep separate?
- **Sending provider limits:** stay on Resend Free or upgrade once the list grows?

## Decision log
- 2026-12-11: Homepage: the weekend section and Editor's choice merged into one band (Figma `523:9895`). Editor's choice now shows only on a quiet weekend.
- 2026-12-11: Built the announcement bar, the calendar shortcut and the homepage band without Figma, from the existing colours and type. The bar is left off the calendar. Later that day it moved above the header at the owner's request: both are fixed, and `--header-offset` (88px + 36px) keeps sticky strips and anchors clear of them. Then onto every page, the calendar and blog landings included (owner: "in all pages").
- 2026-12-11: Started with phase 2 ("This weekend") ahead of the bar. URLs nested under the city (`/cities/lisbon/this-weekend`).
- 2026-12-11: Plan created from the chani.com review. All six ideas accepted. Pre-ticked consent rejected (GDPR). Personalisation via e-mailed token links, not accounts.

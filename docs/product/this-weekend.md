# "This weekend" city pages

`/cities/[city]/this-weekend`, e.g. `/cities/lisbon/this-weekend`: "Art events this weekend in Lisbon". It lists the city's events that are on this Saturday or Sunday. It's a reason to come back every week and a page that can rank for "art events in Lisbon this weekend". Phase 2 of [exec-plans/active/plan-ahead-and-personal-digest.md](../exec-plans/active/plan-ahead-and-personal-digest.md).

**Design:** Figma "Art events this weekend in Lisbon" `551:5191` (2026-12-11).
**Code:** [page.tsx](../../src/app/cities/[city]/this-weekend/page.tsx); the city bar [WeekendCityBar](../../src/components/weekend/WeekendCityBar.tsx), the day strip [WeekendDays](../../src/components/weekend/WeekendDays.tsx) (client) and their styles in [Weekend.module.css](../../src/components/weekend/Weekend.module.css) (the city tabs there are shared with the homepage band); dates and grouping in [src/lib/weekend.ts](../../src/lib/weekend.ts), weekend days from `weekendDays()` in [src/lib/heroBadges.ts](../../src/lib/heroBadges.ts).

## Which weekend
The coming Saturday–Sunday, or the current one on a Saturday or Sunday. Dates are the server's (UTC on Vercel), like everywhere else on the site. The page is cached for at most an hour (`revalidate = 3600`, the same ISR set-up as the city page), so it rolls over to the next weekend within an hour of Sunday midnight.

## Layout (top to bottom)
On the lighter cream `#FAF9F3` (`data-light-page`, like the calendar and event pages).
1. **Breadcrumbs** "Calendar / Cities / Lisbon / This weekend" (Geist 14, muted oxblood, the current page in oxblood), 8px under the header.
2. **Page header** (the calendar's [`PageHeader`](../../src/components/layout/PageHeader.tsx)): the `<h1>` "Art events this weekend in Lisbon" (Newsreader 400 52/52), the italic subline "Workshops, exhibitions and creative meetups, Sat 12 – Sun 13 Dec" (Figma repeats the calendar's subline; the dates were added so they stay on the page), and the CTA row: blush "Join as a founding member" (GA `home_founding_member_click`, `from=weekend_header`) and the muted "See who's going…" line.
3. **City bar** (`551:5233`): a full-width `#F2EFE4` band, 16px padding: a tab per city with something on this weekend, busiest first, as links to each city's weekend page ("Lisbon (43)"; the current city oxblood with a cream name and a blush count, the others unfilled `#9F8080`, `aria-current="page"`). The current city is listed even on a quiet weekend. "43 events on" (Geist 14) on the right, hidden on phones (the selected tab has the count). The tabs scroll sideways when they don't fit.
4. **Day strip** (`551:5228`): `#B1B1B1` hairlines above and below, 24px padding, 40px gaps: "December 2026" (Newsreader SemiBold italic 22) then "12 Saturday", "13 Sunday" (Newsreader Light 18; the selected one SemiBold italic). Only days still to come are listed (on a Sunday, just Sunday). Phones: 18px month, 16px days, 20px gaps so both fit at 375px. Picking a day shows that day's cards. Arrow keys move between days. Figma's strip shows other dates too ("1 Friday", "20 Wednesday"); this page has only the weekend.
5. **Cards** (`551:5192`): the medium Card type ([`CardType`](../../src/components/events/CardType.tsx) `variant="medium"`: sand block, image, kind chip, date · time, 32px title, venue, oxblood "I'm going" → waiting list), 16px apart, three a row from 1024px, two from 640px, one on phones, 42px padding. A day's events (`eventsOnDay()`): those starting that day first, by time, then ones running through it. Both days' cards are in the HTML; the other day's are `hidden`. Card clicks send `weekend_card_click` (`from` = `sat` / `sun` / `next-week`, `city`). A day with nothing on says "Nothing listed for this day yet. Try the other day." A card shows the event's start date, so a show that opened in November reads "Nov 9".
6. **Newsletter band** ([`NewsletterSignup`](../../src/components/home/NewsletterSignup.tsx), source `weekend`), then the footer.

**Quiet weekend:** with nothing on in the city, the day strip is left out and the page shows "Quiet weekend. Here's what's on next week." with up to 6 cards starting in the 7 days after the Sunday, or a short note if there are none.

**Not built from the frame:** the olive "December challenge" strip at the top (a site-wide element, as on the waiting list; the announcement bar fills that spot) and the header's "Log in" (no accounts).

## SEO
- Title "Art events this weekend in {city}", a description with the count and dates, a canonical URL, `ItemList` JSON-LD of the weekend's events, and breadcrumbs (with `BreadcrumbList` JSON-LD).
- In `sitemap.xml` (daily) and `llms.txt` next to each city page. An unknown city 404s, and Portugal-only mode applies through `getEventsByCitySlug()`.

## Links in
- **Header:** "Weekend" in the desktop bar after Calendar (shortened so the five links clear the logo at 1024px), "This weekend" in the menu drawer after Calendar (both from [navLinks.ts](../../src/components/layout/navLinks.ts)). Both go to Lisbon (`WEEKEND_HREF` in [src/lib/weekend.ts](../../src/lib/weekend.ts)).
- **Footer:** "This weekend in Lisbon" and "This weekend in Porto", each under its city's link.
- **City page:** "What's on this weekend →" under its heading.
- **Calendar page:** "This weekend in Lisbon →", an oxblood outline button before "Join as a founding member" in the page header.
- **Announcement bar:** its first message, "This weekend in Lisbon: 43 art events →" ([announcement-bar.md](announcement-bar.md)).
- **Homepage:** the "Art events this weekend" band under the hero (Figma `523:9895`), with a tab per city and four photo cards; it takes Editor's choice's place whenever anything is on ([homepage.md](homepage.md)).

The calendar button and the bar point at the **busiest city this weekend** (Lisbon, in practice), and the homepage band opens on it, from [`getWeekendSummary()`](../../src/lib/weekendSummary.ts). The header and footer links are fixed to Lisbon. The calendar button and the bar were built without a Figma design (2026-12-11), from the site's existing colours and type; the homepage band follows Figma.

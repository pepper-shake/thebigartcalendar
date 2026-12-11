# "This weekend" city pages

`/cities/[city]/this-weekend`, e.g. `/cities/lisbon/this-weekend`: "Art in Lisbon this weekend". It lists the city's events that are on this Saturday or Sunday. It's a reason to come back every week and a page that can rank for "art in Lisbon this weekend". Phase 2 of [exec-plans/active/plan-ahead-and-personal-digest.md](../exec-plans/active/plan-ahead-and-personal-digest.md).

**Code:** [page.tsx](../../src/app/cities/[city]/this-weekend/page.tsx), grouping in [src/lib/weekend.ts](../../src/lib/weekend.ts), weekend dates from `weekendDays()` in [src/lib/heroBadges.ts](../../src/lib/heroBadges.ts) (the same as the homepage hero's "This weekend" badge).

## Which weekend
The coming Saturday–Sunday, or the current one on a Saturday or Sunday. Dates are the server's (UTC on Vercel), like everywhere else on the site. The page is cached for at most an hour (`revalidate = 3600`, the same ISR set-up as the city page), so it rolls over to the next weekend within an hour of Sunday midnight.

## What's listed
The city's current events (published, not finished: `getEventsByCitySlug()`) that overlap the weekend, in these groups, each under an `<h2>` and in start order (date, then time). Empty groups are hidden:
- **Saturday 12 Dec** / **Sunday 13 Dec:** starts and ends within the weekend (workshops, performances, one-day markets), under the day it starts. On a Sunday, Saturday's group is gone (those events have finished).
- **Opening this weekend:** starts this weekend and runs on after it.
- **Last chance:** started before and ends this weekend. The card shows its closing day.
- **On all weekend:** started before and runs on after it. The card shows the weekend's first day still to come, so a show that opened in October doesn't read as an October event.

Cards are the site's `EventCard`. The subline reads "Sat 13 – Sun 14 Dec · 9 events on".

**Quiet weekend:** with nothing on, the page shows "Quiet weekend. Here's what's on next week" with up to 6 events starting in the 7 days after the Sunday. If there are none either, a short note. A link to the full city page ("All upcoming art events in {city} →") closes the page either way.

## SEO
- Title "Art in {city} this weekend", a description with the count and dates, a canonical URL, `ItemList` JSON-LD of the weekend's events, and breadcrumbs Calendar › Cities › {city} › This weekend.
- In `sitemap.xml` (daily) and `llms.txt` next to each city page. An unknown city 404s, and Portugal-only mode applies through `getEventsByCitySlug()`.

## City switcher
Under the subline, one chip per city with events this weekend, busiest first, each with its count ("Lisbon 43"). The current city is filled oxblood with cream text (`aria-current="page"`) and is listed even on a quiet weekend; the others are sand `#E5E1D3`. Geist 14, 10×14px padding, wrapping on phones. Hidden when only one city is listed. The header and footer link to Lisbon, so this is how visitors reach the other cities.

## Links in
- **Header:** "Weekend" in the desktop bar after Calendar (shortened so the five links clear the logo at 1024px), "This weekend" in the full menu after Calendar. Both go to Lisbon (`WEEKEND_HREF` in [src/lib/weekend.ts](../../src/lib/weekend.ts)).
- **Footer:** "This weekend in Lisbon" and "This weekend in Porto", each under its city's link.
- **City page:** "What's on this weekend →" under its heading.
- **Calendar page:** "This weekend in Lisbon →", an oxblood outline button before "Join as a founding member" in the page header.
- **Announcement bar:** its first message, "This weekend in Lisbon: 43 art events →" ([announcement-bar.md](announcement-bar.md)).
- **Homepage:** the "Art events this weekend" band under the hero (Figma `523:9895`), with a tab per city and four photo cards; it takes Editor's choice's place whenever anything is on ([homepage.md](homepage.md)).

The calendar button and the bar point at the **busiest city this weekend** (Lisbon, in practice), and the homepage band opens on it, from [`getWeekendSummary()`](../../src/lib/weekendSummary.ts). The header and footer links are fixed to Lisbon. The calendar button and the bar were built without a Figma design (2026-12-11), from the site's existing colours and type; the homepage band follows Figma.

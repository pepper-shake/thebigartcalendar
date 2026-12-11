# Announcement bar

A thin oxblood band pinned at the very top of the page, above the site header (moved there 2026-12-11 at the owner's request), on every page (the calendar and blog landings too, since 2026-12-11 at the owner's request). It shows one short message at a time, each a link with an arrow. Phase 1 of [exec-plans/active/plan-ahead-and-personal-digest.md](../exec-plans/active/plan-ahead-and-personal-digest.md). Built without a Figma design (2026-12-11).

**Code:** [AnnouncementBar.tsx](../../src/components/layout/AnnouncementBar.tsx) (client: the rotation), messages built on the server in [src/lib/announcements.ts](../../src/lib/announcements.ts), wired in the root layout ([layout.tsx](../../src/app/layout.tsx)) and rendered by [RootHeader](../../src/components/layout/RootHeader.tsx) before the header. Styles: `.announce` in `globals.css`.

## Messages, in order
1. **This weekend:** "This weekend in Lisbon: 43 art events →" to the busiest city's [weekend page](this-weekend.md). Left out on a quiet weekend or if the DB is unreachable.
2. **Seasonal ones** from `SEASONAL` in `announcements.ts`, each with an `until` date (inclusive) after which it drops off by itself. Now: "Christmas workshops in Lisbon: make your gifts by hand →" to the Christmas workshops post, until 24 Dec 2026.
3. **Waiting list:** "Make art with people, not alone. Join the waiting list →" (always there).

To announce something, add an entry to `SEASONAL` (`id`, `text`, `href`, `until`). Keep it short: on a 375px phone about 40 characters fit before the ellipsis.

## Look and behaviour
- 36px tall, oxblood `#5A1F2E`, cream `#F2EFE4` Geist 400 14/18, centred. A message too long for the width ends in an ellipsis. Underlined on hover or keyboard focus.
- Crossfades (0.4s) to the next message every 5 s. Rotation pauses while the pointer or keyboard focus is on the bar and is off under `prefers-reduced-motion` (the first message stays).
- All messages are in the HTML as real links (crawlable); the hidden ones are `inert`. `data-nosnippet` keeps Google from quoting it.
- It stays fixed at the top with the header right under it. `body:has(.announce)` sets `--announce-h: 36px`, which moves the header down and makes `--header-offset` 124px, so the spacer, sticky strips and anchor offsets all clear both. The calendar's fixed-height view simply gets 36px shorter. With no messages the bar isn't rendered and everything falls back to 88px.
- **Blog landings** (no site header, full-screen scroll scenes pinned to the very top): the bar is `inFlow` (`.announce-in-flow`): at the top of the page but scrolling away, so it never covers a pinned scene; `--header-offset` is 0 there and the menu button sits 36px lower.

## Analytics
`announcement_click` with `id` (`this-weekend`, `waiting-list` or the seasonal id). See [analytics.md](../references/analytics.md).

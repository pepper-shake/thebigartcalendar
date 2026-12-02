# Workshops page (`/workshops`)

The workshops type hub has its own design (Figma "Workshops" 481:4662; scrolled state 482:4987). The other type hubs (`/exhibitions`, `/performances`, …) still share [TypeLandingPage](../../src/components/seo/TypeLandingPage.tsx).

Code: [WorkshopsPage](../../src/components/workshops/WorkshopsPage.tsx) (server-rendered) + [WorkshopsMonthNav](../../src/components/workshops/WorkshopsMonthNav.tsx) (the only client part).

## Layout
- **Heading row** — "Workshops" on the left; on the right a short description (`WORKSHOPS_DESCRIPTION`) and the link "Sign up to monthly list of workshops", which jumps to the newsletter band (`#sign-up`). Stacks on phones.
- **Month strip** — reuses the calendar's [MonthStrip](../../src/components/calendar/MonthStrip.tsx): the rolling next 12 months, months without workshops dimmed. It is `position: sticky` under the fixed site header (64px / 102px from md) and drops its top rule once stuck. Picking a month scrolls to that month; while scrolling, the month whose cards are at the top is marked active.
- **Cards** — the calendar card (`EventCard variant="calendar"`), 1 / 2 / 3 columns. Grouped by month (an `sr-only` h2 per month, anchor `#month-YYYY-MM`); each month starts a new row so the strip can tell months apart. A workshop that's already running is listed under the current month.
- **Newsletter band** — the shared [NewsletterSignup](../../src/components/home/NewsletterSignup.tsx), sign-up `source` = `workshops`. Then the footer.

No upcoming workshops → 404, as for the other type hubs.

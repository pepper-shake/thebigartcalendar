# Homepage

`/` is an editorial landing (Figma "Home page"); the calendar itself lives at **`/calendar`** (moved from `/` in Nov 2026). Breadcrumbs, the menu and the footer's "All events" point at `/calendar`; the wordmark points home.

## Layout
Figma "Calendar" → **"Home page"** (`387:2803`, at the top) and **"Home page scroll"** (`411:2361`, scrolled). Section styles are in [`Home.module.css`](../../src/components/home/Home.module.css); fluid sizes reach the Figma values at 1440px, with 42px gutters (`--site-gap`, 24px on phones).
- **Header** — the site header ([`SiteHeader`](../../src/components/layout/SiteHeader.tsx), described in [style.md](../design/style.md) → Layout): the cream bar, as on every other page (Figma `441:2965`). Before 2026-11-29 the homepage passed `overHero` for the oxblood-gradient variant over a hero photo; that variant is still in `SiteHeader` but nothing uses it.
- **Page colour** — the homepage (and the header bar on it) uses a lighter cream, `#FAF9F3` (Figma `450:3312`), via `.homePage` in `Home.module.css`; the site-wide `--page` (`#F2EFE4`) is unchanged elsewhere.
- **Hero** ([`HomeHero.tsx`](../../src/components/home/HomeHero.tsx), Figma `450:3312`, phones `462:4457`, 2026-11-30) — 142px under the header "Art events across Portugal" (Geist 18/32, `#9F8080`; the region follows `REGION`), then 24px apart: the `<h1>` "Good things happen / when you *make art.*" (Newsreader 400 72/64 with 10px between lines, −2%, oxblood — fixed from 768px up, not scaled with the window; on phones 52–72px; "make art." 500 italic olive `#999355`), still led by a visually hidden "Art events, workshops and exhibitions across Portugal: " for search engines, with a plaster bust ([`hero-bust.png`](../../public/home/hero-bust.png)) between "make" and "art." melted into the page by a blurred cream frame ([`hero-bust-vignette.svg`](../../public/home/hero-bust-vignette.svg)); both sit *behind* the text and are sized in `em`, so they scale with the headline. Then the intro (Geist 300 18/32, 692px): "Art isn't only for galleries… let's make something beautiful together." 110px below, three **tiles** (Figma "Event card" `453:3767`): `#F9F8F2`, 484px tall, the still-life artwork centred at 370×484 ([`public/home/tile-*.png`](../../public/home/), halo baked in), a 37/36 serif title, a two-line Geist 16/22 lead at 50% oxblood, and a split button — pink `#FF9FC2` **live count** + oxblood action with blush text and arrow ([`arrow-blush.svg`](../../public/home/arrow-blush.svg)). The whole tile is the link; 2×242px `#F2EFE4` rules sit between tiles. Counts come from [`homeTiles.ts`](../../src/lib/homeTiles.ts) over the current events:
  - *Workshops* → "Find a workshop" → `/workshops`. Count: workshops that aren't drawing sessions.
  - *Drawing* → "Join a session" → `/calendar?date=<next session day>` (`/calendar` if none). Count: events whose title matches drawing / sketch / desenho / croquis / modelo vivo (`isDrawingEvent`; galleries excluded). There's no drawing type or hub yet, so a session only counts if its title says so.
  - *Fairs & shops* → "Browse" → `/places?category=shop`. Count: fairs + auctions + places in the `shop` category.

  The pink chip is hidden when a count is 0, and screen readers hear what the number means ("63 upcoming workshops"). Three across from 900px; below that a sideways row of 280px tiles (the artwork stays 370px and is cropped). 62px to Editor's choice. The previous hero (date-badge cards "This weekend art classes" / "Learn by making" / "Places to know", "Start exploring →", [`heroBadges.ts`](../../src/lib/heroBadges.ts), [`card-*.png`](../../public/home/)) is no longer on the page but is kept for reuse, as are the old photo hero ([`hero.jpg`](../../public/home/hero.jpg)) and the "Next events in Portugal" strip ([`NextDays.tsx`](../../src/components/home/NextDays.tsx)).
- **Editor's choice** ([`EditorChoice.tsx`](../../src/components/home/EditorChoice.tsx)) — a sand `#E5E1D3` band (`id="this-month"`) with the label row inside it: "Editor choice in <u>November</u>" (italic 32px; the month links to `/calendar`) plus `#type` links to the active type hubs (hidden ≤768px). Then four equal cards (Figma "Event card" `433:1702`, variant "Small"): a 310:240 image with a 62px `#F2EFE4` month/day badge 12px in from its top-left corner, then (12px apart) the olive `#D3CFA0` type chip, date · time in venue local time, the title (Newsreader 500, 24/24, −0.48px, oxblood `#5A1F2E`) and the place; meta lines Geist 400 16/18 in oxblood at 50%. 4-up from 1024px, 2-up from 640px; on phones the row scrolls sideways (78vw cards). Unlike the Figma frame's placeholder text, the meta lines are the event's own. Emits `ItemList` JSON-LD.
- **Newsletter sign-up** ([`NewsletterSignup.tsx`](../../src/components/home/NewsletterSignup.tsx)) — the blush band (`CARD_SCHEMES[0]`, oxblood text and button): "Sketch. Make. Meet artists. In your city." (42/56) and a 24px subline in a 788px centred column 10px apart (Figma `411:2360`; the subline wraps at 582px), then an underlined italic e-mail field, a Subscribe button and the consent line. A plain `<form>` posting to the `subscribeToNewsletter` server action, so it works before hydration; it shows "Thank you! You're on the list." in place of the form. The section carries the homepage's size variables itself (`.home` in `Home.module.css`), so it renders identically wherever it's used (homepage, blog, Where art happens, event pages); the Subscribe label is optically centred (padding shifted 0.11em down for Newsreader's high capitals).
- `SiteFooter` (flush, straight after the newsletter).

**Motion** (end of `Home.module.css`, inspired by danielamuntyan.com): on load the hero settles in one piece after another — the eyebrow, the headline (with its bust, as one piece), the intro, then the tiles fade up 14px out of a 6px blur (0.9s, `cubic-bezier(0.22, 1, 0.36, 1)`, ~0.1s apart). Each tile animates as one object — its image, text and button never move separately. Editor's-choice label and cards and the newsletter text and form rise 24px as they scroll into view (`animation-timeline: view()`, behind `@supports`, so browsers without it just show them). Pure CSS — the content is server-rendered and readable without it — and all of it is off under `prefers-reduced-motion: reduce`.

**Deviations from Figma:** copy is in sentence case (style.md rule) where Figma is all lower-case, except the wordmark; the first hero card's "calsses" typo is fixed. Font weights follow Figma exactly: card meta and `#type` links Geist Regular 400, newsletter title and subline Newsreader Regular 400, editor's-choice card titles Newsreader Medium 500, everything else Newsreader 300 (Newsreader is loaded at 300/400/500/600). The scroll frame's olive editor's-choice band was not used — the sand band from "Home page" is.

[`WhatsNew.tsx`](../../src/components/home/WhatsNew.tsx) / [`whatsNew.ts`](../../src/lib/whatsNew.ts) (the events + blog-post feed) are no longer on the page — the new design has no slot for them — but are kept for reuse.

## Choosing the editor's picks
Picks are set by hand each month in [`src/lib/editorPicks.ts`](../../src/lib/editorPicks.ts): `EDITOR_PICKS['2026-11'] = ['event-slug', …]` — slugs are the part after `/events/`, in display order; the homepage shows four (`EDITOR_PICKS_COUNT`). Picks that are hidden, deleted or finished drop out. A pick can be `{ slug, image }` to use a different image on the homepage card only (the event page is unchanged); put uploaded files in `public/editor-picks/<YYYY-MM>/`. Missing places are topped up with the soonest upcoming events that have an image; when **no** pick is live the label reads "Coming up in <Month>" instead of "Editor choice".

## Caching
The page uses `export const revalidate = 600` (ISR); its event reads come from the shared hourly data cache (ARCHITECTURE.md §Caching), so re-rendering it doesn't wake Neon. Picks changes ship with a deploy, which rebuilds it.

## Newsletter (collect-only)
Sign-ups go to the `newsletter_subscribers` table ([schema snapshot](../generated/db-schema.md)); **no e-mails are sent yet**. The server action lower-cases the address, ignores repeats (`ON CONFLICT DO NOTHING`), stores the consent wording from [`src/lib/newsletter.ts`](../../src/lib/newsletter.ts), and treats a filled honeypot field (`company`) as a silent success. To read the list, query the table in Retool or `npm run db:studio`.

The table was created by hand, not with `db:push` (which can overreach, see AGENTS.md landmines):

```sql
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  email text PRIMARY KEY,
  source text NOT NULL,
  consent_text text NOT NULL,
  status text NOT NULL DEFAULT 'subscribed',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
```

Before the first newsletter goes out: choose a sending provider, confirm addresses (double opt-in) and add an unsubscribe link, as noted in [SECURITY.md](../SECURITY.md).

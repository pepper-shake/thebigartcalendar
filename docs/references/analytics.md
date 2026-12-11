# Analytics — Google Analytics + Microsoft Clarity

Two tools, both behind one consent banner (the audience is in the EU, so analytics cookies and session recording need opt-in).

| Tool | What it's for | ID | Env override |
|---|---|---|---|
| Google Analytics 4 | Traffic, sources, page views | `G-HVVFL89D97` | `NEXT_PUBLIC_GA_ID` |
| Microsoft Clarity | Session recordings, heatmaps, rage/dead clicks | `z388qcjow1` | `NEXT_PUBLIC_CLARITY_ID` |

Clarity was picked over Datadog Session Replay (2026-10-25): free with no session cap, built for product questions (heatmaps, scroll depth), and links to GA. Datadog is paid per session and aimed at engineering debugging (errors, traces).

## How consent works
- **Choice storage:** `localStorage['bac-analytics-consent']` = `granted` | `denied`; missing = not asked yet → the banner shows. Helpers in [src/lib/consent.ts](../../src/lib/consent.ts).
- **Google Analytics** ([GoogleAnalytics.tsx](../../src/components/analytics/GoogleAnalytics.tsx)) always loads, in **Consent Mode**: `analytics_storage` and all ad signals default to `denied` (no cookies, only anonymous pings), and a stored `granted` choice is applied before `config`.
- **Clarity** ([Consent.tsx](../../src/components/analytics/Consent.tsx)) is **not loaded at all** until the visitor accepts. On load it's told `consentv2 { analytics_Storage: granted, ad_Storage: denied }`, which is the consent signal Clarity expects for EEA visitors.
- **Changing your mind:** "Cookie settings" in the site footer (rendered on every page) re-opens the banner **without clearing the stored choice** — the current choice is the filled button, and × closes it unchanged. Picking a new option saves it and pushes it to both tools (`gtag('consent','update')` / `clarity('consentv2')`).
- **Banner copy:** "It's that bothersome cookie notice" + a short paragraph, in `ConsentBanner` in Consent.tsx.
- Clarity's default masking stays on (form inputs are masked), so contact-form text isn't recorded.

## Internal traffic (your own visits)
GA4's **Internal Traffic** data filter (Admin → Data collection → Data filters) is **Active** since 2026-11-29 and drops every hit with `traffic_type = internal`. Two things set that value:
- **IP rule** (Admin → Data streams → Configure tag settings → Define internal traffic): the home IP. Misses mobile data, a changed home IP and IPv6.
- **Browser flag** (since 2026-12-08, [GoogleAnalytics.tsx](../../src/components/analytics/GoogleAnalytics.tsx)): `localStorage['bac-internal-traffic'] = '1'` makes the tag send `traffic_type: 'internal'` on every hit. It's set automatically when a page opens from a local dev server (referrer on `localhost` / `127.0.0.1`, e.g. the `localhost:5173 / referral` sessions that were 19 of 50 sessions on 29 Nov–7 Dec) or runs on localhost, and by hand with **`?internal=1`** on any page (do it once on your phone). `?internal=0` clears it.

Filters aren't retroactive: data before 2026-12-08 still includes the localhost-referral sessions, so exclude `Session source = localhost:5173` in reports covering that period.

## Clarity dashboard
- Platform tiles in "Installation methods" (Wix, Shopify, WordPress…) don't apply; this is a custom Next.js app, so the tag is in code.
- The project ID is under **Settings → Overview**.
- Local dev (`localhost`) also sends recordings once you accept; filter by URL in the dashboard, or decline locally.

## Blog funnel (seen → opened → read → dropped)
Custom events, sent with `trackEvent` ([src/lib/analytics.ts](../../src/lib/analytics.ts)) to GA (as events, `post` = slug) and Clarity (as custom tags):

| Step | How it's measured |
|---|---|
| **Seen** | Page views of `/blog` (the cards are visible straight away). |
| **Opened** | `blog_card_click` on a `/blog` card ([BlogCardLink](../../src/components/analytics/BlogCardLink.tsx)); page views of `/blog/<slug>` also count visits from Instagram, Google, etc. |
| **Read** | `blog_read_25`, `blog_read_50`, `blog_read_75`, `blog_read_finish`, each once per visit, by how far the visitor scrolled toward the footer ([BlogReadTracker](../../src/components/analytics/BlogReadTracker.tsx), added to each post's route). |
| **Dropped** | Post page views minus `blog_read_finish`; the last milestone reached says where people left. |

**Where to look:**
- **GA → Reports → Engagement → Events**: counts per event name (new events show up within about 24 hours). For the step-by-step drop-off, **Explore → Funnel exploration** with the steps: page view of `/blog/<slug>` → `blog_read_25` → `blog_read_50` → `blog_read_75` → `blog_read_finish`.
- **Clarity → Heatmaps → Scroll** on the post URL: the share of visitors who reached each point of the page. **Recordings**, filtered by custom tag (e.g. `blog_read_finish`), show individual visits.

GA only receives cookieless, anonymous pings from visitors who didn't accept the banner, so its counts for them are modelled estimates. Clarity sees only visitors who accepted.

New posts: add `<BlogReadTracker slug={post.slug} />` to the post's `page.tsx`.

## Homepage events
Sent with `trackEvent` like the blog funnel. Clicks use [TrackedLink](../../src/components/analytics/TrackedLink.tsx); blog cards in What's new send `blog_card_click` too (via `BlogCardLink`'s `also`), so the blog funnel still counts opens from the homepage.

| Event | When | Params |
|---|---|---|
| `newsletter_signup` | The newsletter form succeeds ([NewsletterSignup](../../src/components/home/NewsletterSignup.tsx)) | `source` = `home`, `calendar`, `event`, `where-art-happens`, `blog`, `workshops`, `places` or `weekend` (the weekend pages, since 2026-12-11) (the homepage and event pages had no band 2026-12-05 → 2026-12-11; `calendar` since 2026-12-11) |
| `announcement_click` | A message in the announcement bar is clicked ([AnnouncementBar](../../src/components/layout/AnnouncementBar.tsx), since 2026-12-11) | `id` = `this-weekend`, `waiting-list` or a seasonal id from [announcements.ts](../../src/lib/announcements.ts) |
| `editor_choice_click` | A card in Editor's choice is clicked (only shown on a quiet weekend since 2026-12-11) | `item` = event slug, `position` 1–5 (1 = large card) |
| `more_like_this_click` | A card in an event page's "More like this" row is clicked | `item` = event slug, `position` 1–4 |
| `next_day_click` | A day in the next-days strip is clicked (strip not on the homepage since 2026-11-29) | `date` = YYYY-MM-DD, `position` 1–4 |
| `full_calendar_click` | Links to the full calendar | `from` = `home_hero` 2026-11-29 → 2026-11-30 only (the "Start exploring →" button, now removed), `home` before |
| `home_hero_card_click` | One of the three homepage tiles is clicked (below Editor's choice since 2026-12-05; the name is kept) | `card` = `workshops` / `drawing` / `shops`, `position` 1–3 (since 2026-11-30; before: `weekend` / `workshops` / `places`) |
| `home_founding_member_click` | A "Join as a founding member" button (→ /waiting-list): the homepage hero, the /places page header or the /calendar page header | `from` = `home_hero` (since 2026-12-05), `places_header`, `calendar_header` or `weekend_header` (since 2026-12-11) |
| `contact_submit` | The /contact form succeeds ([ContactForm](../../src/app/contact/ContactForm.tsx)) | none |
| `waitlist_signup` | The /waiting-list form succeeds ([WaitlistForm](../../src/app/waiting-list/WaitlistForm.tsx)), or the event page's "I'm going" pop-up ([ImGoingButton](../../src/components/events/ImGoingButton.tsx)) | `from` = `event` for the pop-up; none on /waiting-list |
| `im_going_open` | The "I'm going" button on an event page opens the waiting-list pop-up | none |
| `im_going_typed` | First keystroke in the pop-up's e-mail field (once per opening; since 2026-12-11) | none |
| `im_going_error` | A submit is refused (since 2026-12-11) | `reason` = `email` (browser: empty/malformed address), `no_consent` (browser: box not ticked), `server` (the action refused or failed) |
| `im_going_book_click` | "Just book on the organiser's site ↗" in the pop-up (since 2026-12-11) | `stage` = `viewed` / `typed` / `done` |
| `im_going_close` | The pop-up is closed (✕, Escape, tap outside; since 2026-12-11) | `stage` = `viewed` (left without typing) / `typed` (typed, didn't finish) / `done` (after signing up) |
| `weekend_shortcut_click` | A link to a "This weekend" page: the calendar header's outline button or the homepage band's "See what's on this weekend" (since 2026-12-11) | `from` = `calendar` \| `home`, `city` = city slug |
| `weekend_card_click` | A card in the homepage's "Art events this weekend" band, or on a `/cities/<city>/this-weekend` page (since 2026-12-11) | `item` = event slug, `position`, `city`; on the weekend page also `from` = `sat` / `sun` / `next-week` |
| `whats_new_click` | A card in What's new? is clicked | `kind` = `event` \| `post`, `item` = slug, `position` 1–6 |

**"I'm going" funnel:** `im_going_open` → `im_going_typed` → `waitlist_signup` (`from=event`); the exits are `im_going_close` and `im_going_book_click` (their `stage` says where), and `im_going_error` shows a submit that was blocked. `stage` and `reason` are registered as custom dimensions ("Stage", "Reason", 2026-12-11), so they show in standard reports from that day on.

**Key events** (GA → Admin → Data display → Events → Key events): `waitlist_signup` (marked 2026-12-06). `newsletter_signup` should be one too, but it hasn't been received yet, so GA can't list it; star it under Recent events once it appears. GA lists a new event name only after it has been received once.

**Custom dimensions** (Admin → Custom definitions, event-scoped): `card` = "Hero card" (2026-11-29), `from` = "From" (2026-12-06; e.g. `waitlist_signup` from the event pop-up vs /waiting-list), `stage` = "Stage" and `reason` = "Reason" (2026-12-11; the "I'm going" pop-up's drop-off). `item`/`position`/`kind` aren't registered, so they're visible in Explore and DebugView only.

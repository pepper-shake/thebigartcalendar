# Event curation

How a human corrects and moderates scraped events without fighting the daily scraper.

## Model
Scraped values stay pristine in their base columns. Human edits go in parallel **override** columns; a **status** column controls visibility.

| Column | Purpose |
|---|---|
| `status` | `published` (default) · `hidden` · `pending`. The public site shows only `published`. |
| `image_url_override` | Hosted image URL (Vercel Blob) that wins over the scraped `image_url`. |
| `title_override` | Cleaned-up title. **Display-only** — the dedup id still hashes the original scraped title, so this is safe. |
| `description_override` | Cleaned-up description. |
| `curated_at` | Timestamp of the last manual edit. |

## How it takes effect
- [src/lib/transform.ts](../../src/lib/transform.ts) `toArtEvent()` merges `override ?? base` for title, description, and image.
- **Image fallback ladder** — an event's picture resolves in [src/lib/organiser-images.ts](../../src/lib/organiser-images.ts) as: `image_url_override` → scraped `image_url` → **organiser default** → **site placeholder**, so no event ever renders imageless. The organiser default lives in the `organiser_defaults` table (keyed by `source_name`), uploaded self-service via the admin UI (Retool → Vercel Blob) and joined in at read time by `getAllEvents()`. Final catch-all: `public/default-event.svg`.
  - **Rotating house images** — an organiser listed in `ORGANISER_DEFAULT_SETS` (same file) gets one of several images from `public/organisers/` instead of its single default, picked by a hash of the event id (stable per event, varied across sessions). Currently: Lisbon Drawing Club and MACS (the same 3 drawings). Only a fallback — an event's own poster always wins. Add a set in code; no DB change.
  - **Google Form screenshots are ignored** — Linktree's auto-thumbnail for a Google Form link (`ugc.production.linktr.ee/…-w1200-h630-p.png`) is a picture of the form text, so `isFormScreenshot()` treats it as no image, both at render time and in the Lisbon Drawing Club parser.
- [src/db/queries.ts](../../src/db/queries.ts) `getAllEvents()` filters `status = 'published'`.
- **Revert an edit** by setting its override back to `NULL` (falls back to the latest scraped value).
- Edits appear on the next render of the calendar page (it reads the DB at request time). If ISR/caching is added later, revalidate after edits — see [references/next-16.md](../references/next-16.md).

## Why edits survive re-scrapes
The scraper's `onConflictDoUpdate` set block in [scripts/lib/upsert.ts](../../scripts/lib/upsert.ts) lists **only base columns**. Columns it doesn't list are untouched on conflict, so curation columns persist automatically.
**⚠️ Never add `status`, `*_override`, or `curated_at` to that set block** (there's a guard comment there).

## Workflow
Events publish immediately (`status` defaults to `published`). The operator uses the editor to fix images/titles/descriptions and set `status='hidden'` for junk — "fix & hide", not "approve everything". To switch to opt-in moderation later, default `status` to `pending` (the read query already filters to `published`).

Editing happens in Retool: [references/retool.md](../references/retool.md). Image uploads: [references/vercel-blob.md](../references/vercel-blob.md). Rationale: [decision #0002](../design/decisions.md).

## Automatic hiding of duplicate (retitled) rows
When an organiser renames an event, its page/form, date and time stay the same but the title changes, so the dedup id (`hash(sourceUrl + title + startDate)`) changes and the next scrape adds a second row (e.g. Lisbon Drawing Club's form went "#193 Fab Lab" → "#193 Drag at FAB LAB" → "#194 Drag at FAB LAB" = three rows for one session). [scripts/lib/dedupe.ts](../../scripts/lib/dedupe.ts) runs after **every** scrape, for **all sources**:
- Published, not-yet-ended rows of one source with the same `source_url` + `start_date` + `start_time` + `venue` are one event. The newest scrape (the organiser's current title) stays; older copies get `status='hidden'`.
- Skipped: rows with no `start_time` (an untimed row on a shared listing page could be a different event), hand-entered `manual:` rows. A curated row (`curated_at`/`*_override`) is never hidden and, if a group has one, it is the copy kept.
- Brake: hides nothing (GitHub Actions warning) if it would hide more than 25 rows — usually a parser change, check by hand.
- Logged as `[dupes] hiding …` with each id and the title kept. Undo: `status='published'` and set `curated_at` (Retool does) so it isn't hidden again.
- **Preview:** `npx tsx scripts/dev/dupes-dry-run.ts` (only SELECTs; safe against prod).

## Automatic hiding of stale rows
The scraper only inserts/updates, so an event the organiser removes or retitles (new title → new id → a second row) would otherwise stay published. [scripts/lib/stale.ts](../../scripts/lib/stale.ts) sweeps those after each run, for **opted-in structured sources only** (list in [ARCHITECTURE.md §Scrape](../ARCHITECTURE.md)): a parser opts in by returning `listing(sourceName, events, skipped)` from its `run()`.
- **What it hides:** rows of that `source_name` with `status='published'`, `start_date` after today, not returned by this run. It sets `status='hidden'` only — a separate `UPDATE`, never part of the upsert's set block.
- **What it never touches:** rows with `curated_at` or any `*_override` set (a human looked at them), hand-entered rows (`external_id` starting `manual:` — e.g. Amazonas shares its `source_name` with manual entries), rows already hidden/pending, rows starting today or earlier. It never un-hides and never deletes.
- **Brakes (hide nothing, warn in the Actions run):** the run returned 0 events; the parser couldn't read part of the listing (a detail page failed, an unparsed form option, an API page that came back full); or it would hide more rows than the source still lists (more than half its upcoming rows). Check the source, then hide by hand in Retool if needed. Example, 2026-11-29: Fable's Linktree changed shape and the parser returned 0 events — the brake kept its 3 real events published.
- **Spotting / undoing:** every hidden row is logged as `[stale] <source>: hiding …` with its id. Auto-hidden rows are `status='hidden'` with `curated_at` NULL (human hides set `curated_at`). Undo by setting `status='published'` — but if the source still doesn't list it, the next run hides it again, so also set `curated_at` (Retool does) to pin it.
- **Sold out counts as gone** for parsers that skip sold-out sessions (Monique Clara, Galeria 1758, Amazonas' Luma/Omira links): the row is hidden once it sells out, matching what a fresh scrape would show.
- **Changing a parser's id scheme** makes every existing row look stale at once, so the brake usually trips and the old copies stay until hidden by hand — hide the old-id rows after the first run with the new ids.
- **Preview what it would hide:** `npx tsx scripts/dev/stale-dry-run.ts` fetches the opted-in sources live without writing and lists the rows of the **local** DB (`npm run db:local` + `copy-prod-to-local`, see AGENTS.md) it would hide.

## Manual events
For places with **no scrapable source** (Instagram-only venues, e.g. Svet Space; or a small site with a few dated sessions, e.g. Eva Lé Ceramics), events are hand-entered as reviewable data in [scripts/manual/events.ts](../../scripts/manual/events.ts), then `npm run events:manual` upserts them.
- Each entry gives title, type and date (+ optional times, price, description); venue, address, image and booking link fall back to the venue's defaults in `MANUAL_VENUES` there. The event page's "original source" button links to `source` when it's a URL, else `ticketsUrl`, else the venue. A visiting artist who runs the event goes in `organiser` (name + link); it then also replaces the source name, since the place matcher falls back to that for the organiser. The upsert never rewrites `organiser_name`/`organiser_url`/`venue_url` on an existing row (they're hand-edited in Retool, see [retool.md](../references/retool.md)), so changing a venue's link or an event's organiser after its first sync needs a direct update of that row.
- Same write path as the scraper (`upsertEvents`), so curation columns survive re-syncs. The id is `hash("manual:<venue>" + title + date[+time])`, so fixing a typo in a title creates a new row: hide the old one via curation. Adding times to an entry that was first synced without them would likewise change its id, so set `idWithoutTime: true` on it to keep updating the existing row.
- Removing an entry does **not** delete the row; past entries can stay in the file.
- **Give a manual event its sign-up link (`ticketsUrl`) when one exists.** The Amazonas parser skips Linktree links whose URL matches a manual entry's `ticketsUrl`; without it, a workshop you entered by hand is scraped again under the organiser's title and shows twice (Kinusaiga workshop, Dec 2026 — the scraped copies were hidden by hand).
- Only add what the source says: poster/post details, no invented descriptions. Skip non-art items (language clubs) and studio-time offers (coworking), as with scraped sources.

## Known duplicate source: Disco Wheel
Disco Wheel runs a workshop almost every day, so the read path shows **at most 6 of its events per calendar month**, spread evenly across the month (`MONTHLY_CAP_BY_SOURCE` in [src/db/queries.ts](../../src/db/queries.ts)). The other rows stay in the DB untouched; add a source to that map to cap it too.

Disco Wheel sometimes republishes a workshop slot as a new Shopify product. The parser's id hashes the product URL, so the slot gets a second row; the old product drops out of the shop, so the [stale-row sweep](#automatic-hiding-of-stale-rows) now hides the old row on the next run (upcoming rows only). For older backlog, `npx tsx scripts/dev/hide-disco-wheel-dupes.ts` lists the older copies (dry run; add `--prod` for production and `--apply` to hide them). It only sets `status='hidden'`, which can be reversed. The root fix is a slot-based id in [scripts/parsers/disco-wheel.ts](../../scripts/parsers/disco-wheel.ts), still to do.

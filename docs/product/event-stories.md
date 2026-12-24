# Event stories

A short editorial paragraph on an event page, written for creative people, in its own full-width band, "Why it's worth going", between the event panel and "More like this". Idea taken from Object & Archive's print pages (2026-12-10): one story per piece, specific rather than promotional. Claude writes them automatically every day; the owner reviews when there's time.

## How it works
1. **Daily, after the scrape** (`Write event stories` step in [scrape.yml](../../.github/workflows/scrape.yml); `continue-on-error`, so it never turns the run red): [scripts/stories/generate.ts](../../scripts/stories/generate.ts) groups upcoming published events by **organiser page** (`source_url`). Every session of a workshop shares one story. When one page lists different events (Absent's Luma link), each title gets its own.
2. **Thin pages are skipped without a Claude call:** under 200 characters of description → `status='skipped'`, note "thin source".
3. **Claude writes** (`claude-opus-5-5`, effort medium, JSON output: angle, body, forYouIf, or skip). Its instructions are the whole of [scripts/stories/prompt.md](../../scripts/stories/prompt.md), and the page's text (title, organiser, venue, price, session times, description; no dates) is the only allowed source of facts.
4. **Checks before saving:**
   - in code ([checks.ts](../../scripts/stories/checks.ts)): 45–130 words, no exclamation marks, none of the phrases under "## Banned" in prompt.md, and every number must appear in the source;
   - then a **fact check by Claude** (effort low): every claim about the event must be supported by the source. Translation, paraphrase and a one-line general definition of a technique are allowed.
   - If a check fails, Claude rewrites once with the problems as feedback. If it fails again, the page is saved as `skipped` with the problems in `note`. If the page already has a story, that story stays and only the `note` changes.
5. **Saved as `draft`** in `event_stories` ([schema](../generated/db-schema.md#event_stories)). Drafts show on the site straight away: the owner chose to publish first and review later.
6. **Shown** by [events/[slug]/page.tsx](../../src/app/events/[slug]/page.tsx) via `getStory()` in [queries.ts](../../src/db/queries.ts): all `draft`/`approved` stories in one query, kept in the hourly data cache, so event pages add no DB load. A new story appears within about an hour. The story is also the page's meta description (cut at a word boundary near 155 characters).

**Max 40 new stories per run** (`--limit`). Pages are retried only when the organiser's text changes (`source_hash`): new session dates don't count.

**Sources Claude reads get one attempt per page.** Parsers that use `extractEventsFromHtml` (Salted Books, Pink Dolphin, Misto Lab…) get a freshly worded description on every scrape, so the hash changes when the organiser changed nothing. Until 2026-12-24 that rewrote the same ~8 pages almost daily, about two thirds of the story cost, and a failed rewrite removed a good story. These sources are listed in [wants.ts](../../scripts/stories/wants.ts); a test keeps the list in step with the parsers. If one of these organisers really changes a page, refresh it by hand with `--only <source_url>`.

## Changing the style
Edit [scripts/stories/prompt.md](../../scripts/stories/prompt.md): who it's for, what to write, the fact rules, voice, when to skip, the banned list and the examples. It's plain markdown, and HTML comments are stripped before it's sent. Then rewrite the unreviewed drafts in the new style:
```bash
npm run stories:generate -- --redo --limit 300
```
`--redo` rewrites only `draft` rows written with an older prompt (`prompt_version`). `approved`, `hidden` and hand-written (`model='manual'`) rows are never touched. Try a change first without saving: `npm run stories:generate -- --dry --limit 5`, or `--dry --only <source_url>` for one page. Without `--dry`, `--only` rewrites that page even if nothing changed (never `approved`, `hidden` or hand-written).

## Reviewing
In the database (Retool or `db:studio`), table `event_stories`:
- **Approve:** edit `body` / `for_you_if` if needed, set `status='approved'` and `reviewed_at=now()`. Approved stories are never rewritten.
- **Remove from the site:** `status='hidden'`.
- **Write one by hand:** add it to [scripts/stories/manual.ts](../../scripts/stories/manual.ts). The next run inserts it once (`model='manual'`) and never overwrites it. The first 10 stories (2026-12-11) are there.
- Skipped pages and their reasons are rows with `status='skipped'`.

Approved stories you like are good candidates for the examples in prompt.md.

## Display (Figma "Point of view" `551:3990`)
A cream `#F2EFE4` band, 42px under the panel, built with `Band` ([Band.tsx](../../src/components/layout/Band.tsx)) using its `split` layout. From 1024px the heading "Why it's worth going" (Newsreader 300 42/48, −0.84px) is on the left, and the story (Geist 300 24/32, −0.24px, oxblood) is in a 568px column on the right, 66px from the edge, lining up with the event image above. Padding is 50px top and bottom. It stacks below 1024px (heading 28/32, story 20/28). "*For you if* …" is its own paragraph; that line isn't in the Figma frame, which shows one placeholder paragraph. Events without a story get no band.

## Cost
Each written story is 2–3 Claude calls. The run log ends with the tokens used and an estimate in dollars at Opus 5.5 prices ($4 / $20 per million tokens). Most days only a handful of new pages appear.

## Tests
`npx tsx --test scripts/stories/*.test.ts`

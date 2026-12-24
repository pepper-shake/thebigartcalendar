# English descriptions

Some organisers (Artlier, Retrosaria Rosa Pomar) write their event descriptions in Portuguese. The site is in English, so Claude translates each such description once and the site shows the English version. Titles are not translated.

## How it works
1. **Daily, after the scrape and before the stories** (`Translate descriptions` step in [scrape.yml](../../.github/workflows/scrape.yml); `continue-on-error`, so it never turns the run red): [scripts/translations/translate.ts](../../scripts/translations/translate.ts) collects the descriptions of upcoming published events in the visible countries.
2. **Finding other languages is free:** `looksEnglish()` in [checks.ts](../../scripts/translations/checks.ts) counts common English words. Only texts that don't look English go to Claude. A short English text can slip through; Claude answers "en" and that is remembered.
3. **One translation per text.** The table `description_translations` ([schema](../generated/db-schema.md#description_translations)) is keyed by a hash of the organiser's text, so every date of a workshop shares a row and a daily re-scrape costs nothing. The "Session 2 of 4…" line our Artlier parser adds is already English and is left out of the hash. When the organiser changes the text, the hash changes and it is translated again.
4. **Claude translates** (`READER_MODEL`, Haiku 5.5, effort low).
5. **Checks in code before saving:** every number must match the original, the length must be similar, and the result must be English. One retry with the problems as feedback. If that fails too, the row is saved with `english` NULL and the reason in `note`, and the site keeps showing the original.
6. **Shown** by `queryAllEvents()` in [queries.ts](../../src/db/queries.ts), which swaps in the English text, so every page, the meta descriptions and the JSON-LD get it. It uses the hourly data cache: a new translation appears within about an hour.

`events.description` keeps the scraped original: the daily scrape overwrites that column, and stories are still written from the organiser's own words. `description_override` still wins over everything, and those events are never translated.

## Fixing a translation
In the database (Retool or `db:studio`), edit `english` in `description_translations`. The translator never updates an existing row. To have a text translated again, delete its row; to go back to the original, set `english` to NULL.

## Running it by hand
```bash
npm run descriptions:translate -- --dry --limit 5   # print, don't save
npm run descriptions:translate                      # save (max 100 texts per run)
```

## Cost
The first run (46 texts, 2026-12-24) costs about $0.014. After that only new or changed texts are sent. The log ends with the tokens used and an estimate at Haiku 5.5 prices ($0.10 / $0.50 per million).

## Tests
`npx tsx --test scripts/translations/*.test.ts`

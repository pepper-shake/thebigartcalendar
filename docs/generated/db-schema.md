# DB schema (snapshot)

> **Maintained from [src/db/schema.ts](../../src/db/schema.ts)** — the code is authoritative. Refresh this file when the schema changes; `npm run db:push` applies the schema to Neon, `npm run db:studio` browses it. Don't rely on this over the code.

## `events`
| Column | Type | Notes |
|---|---|---|
| `id` | text PK | `hash(sourceUrl + title + startDate)` |
| `title` | text NOT NULL | |
| `type` | text NOT NULL | gallery · fair · workshop · performance · auction |
| `start_date` | date NOT NULL | |
| `end_date` | date | |
| `start_time` / `end_time` | text | "HH:MM" |
| `venue` / `city` / `country` / `address` | text | |
| `description` | text | |
| `image_url` | text | scraped (often a hotlink) |
| `tickets_url` | text | |
| `price` | text | e.g. "€40", "Free" |
| `tags` | text[] | |
| `source_url` | text NOT NULL | |
| `source_name` | text NOT NULL | |
| `external_id` | text | |
| `scraped_at` | timestamptz NOT NULL, default `now()` | |
| **`status`** | text NOT NULL, default `'published'` | published · hidden · pending — see [curation](../product/event-curation.md) |
| **`image_url_override`** | text | wins over `image_url` at read time |
| **`title_override`** | text | display-only |
| **`description_override`** | text | |
| **`curated_at`** | timestamptz | last manual edit |

## `places`
Hand-curated directory — see [product/places.md](../product/places.md). Events link at read time (no FK).

| Column | Type | Notes |
|---|---|---|
| `id` | text PK | = slug at creation, never changes |
| `slug` | text NOT NULL UNIQUE | `/places/<slug>` |
| `name` | text NOT NULL | |
| `aliases` | text[] | other names events use (matched after slug-normalization) |
| `kind` | text NOT NULL | venue · organiser · both |
| `category` | text | gallery · museum · studio · workshop-space · shop · artist-run · collective · other |
| `description` / `image_url` / `address` / `city` / `country` | text | |
| `lat` / `lng` | double precision | |
| `website_url` / `instagram_url` | text | |
| `opening_hours` | jsonb | `{ mon..sun: "HH:MM-HH:MM", note? }`; missing day = closed; null = unknown |
| `status` | text NOT NULL, default `'published'` | published · hidden |
| `created_at` / `updated_at` | timestamptz NOT NULL, default `now()` | |

**Blog `posts` table:** not yet created — planned in [exec-plans/active/admin-and-content-platform.md](../exec-plans/active/admin-and-content-platform.md).

## `newsletter_subscribers`
Homepage newsletter sign-ups (personal data — see [SECURITY.md](../SECURITY.md)). Created by hand with `CREATE TABLE IF NOT EXISTS`, not `db:push`.

| Column | Type | Notes |
|---|---|---|
| `email` | text PK | lower-cased; a repeat sign-up is a no-op |
| `source` | text NOT NULL | where they signed up, e.g. `home` |
| `consent_text` | text NOT NULL | the consent wording shown at sign-up |
| `status` | text NOT NULL DEFAULT `'subscribed'` | `subscribed` \| `unsubscribed` |
| `created_at` | timestamptz NOT NULL DEFAULT now() | |

## `contact_messages`
Messages from the `/contact` form (personal data, see [SECURITY.md](../SECURITY.md)). Created by hand with `CREATE TABLE IF NOT EXISTS`, not `db:push`. Flow: [product/contact.md](../product/contact.md).

| Column | Type | Notes |
|---|---|---|
| `id` | serial PK | |
| `name` | text NOT NULL | ≤200 chars |
| `email` | text NOT NULL | as typed (trimmed) |
| `message` | text NOT NULL | ≤5000 chars |
| `emailed_at` | timestamptz | set once Resend accepted the e-mail; null = never e-mailed |
| `created_at` | timestamptz NOT NULL DEFAULT now() | |

## `waitlist_signups`
Sign-ups from `/waiting-list` (personal data, see [SECURITY.md](../SECURITY.md)). Created by hand with `CREATE TABLE IF NOT EXISTS`, not `db:push`. Flow: [product/waiting-list.md](../product/waiting-list.md).

| Column | Type | Notes |
|---|---|---|
| `email` | text PK | lower-cased; a repeat sign-up updates city and interests |
| `city` | text NOT NULL | `lisbon` \| `porto` \| `elsewhere` |
| `interests` | text[] NOT NULL DEFAULT `'{}'` | any of `drawing`, `painting`, `ceramics`, `printmaking`, `curious` |
| `consent_text` | text NOT NULL | the consent wording shown at sign-up |
| `event_slugs` | text[] NOT NULL DEFAULT `'{}'` | events they said "I'm going" to (event-page pop-up); appended on repeat |
| `created_at` | timestamptz NOT NULL DEFAULT now() | |
| `updated_at` | timestamptz NOT NULL DEFAULT now() | last sign-up with this e-mail |


## `description_translations`
English versions of descriptions written in another language, one per distinct text. Created by hand with [scripts/translations/create-table.sql](../../scripts/translations/create-table.sql) (`CREATE TABLE IF NOT EXISTS`), not `db:push`. Flow: [product/description-translations.md](../product/description-translations.md).

| Column | Type | Notes |
|---|---|---|
| `source_hash` | text PK | hash of the organiser's text, without our "Session x of y" line |
| `source_text` | text NOT NULL | the original |
| `language` | text | of the original, e.g. `pt` |
| `english` | text | shown on the site; null = show the original |
| `note` | text | why `english` is null (already English, failed checks) |
| `model` | text | Claude model id |
| `created_at` | timestamptz NOT NULL DEFAULT now() | |

## `event_stories`
"Why it's worth going" stories on event pages, one per organiser page. Created by hand with [scripts/stories/create-table.sql](../../scripts/stories/create-table.sql) (`CREATE TABLE IF NOT EXISTS`), not `db:push`. Flow: [product/event-stories.md](../product/event-stories.md).

| Column | Type | Notes |
|---|---|---|
| `key` | text PK | `source_url`, or `source_url#<lower title>` when one page lists different events |
| `source_url` | text NOT NULL | matches `events.source_url`; indexed |
| `title` | text | only for shared source URLs |
| `angle` | text | the angle the story takes (review aid) |
| `body` | text | the story; null when skipped |
| `for_you_if` | text | finishes "For you if …" |
| `status` | text NOT NULL DEFAULT `'draft'` | `draft` (shown, unreviewed) · `approved` (shown) · `hidden` · `skipped` (thin source / failed checks) |
| `note` | text | why it was skipped |
| `source_hash` | text | hash of the content it was written from; a change triggers a rewrite of drafts |
| `prompt_version` | text | hash of `scripts/stories/prompt.md` |
| `model` | text | Claude model id, `manual` (hand-written, never rewritten) or `none` |
| `created_at` / `updated_at` | timestamptz NOT NULL DEFAULT now() | |
| `reviewed_at` | timestamptz | set when you review it |

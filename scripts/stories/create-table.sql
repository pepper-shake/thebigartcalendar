-- event_stories (see src/db/schema.ts, docs/product/event-stories.md).
-- Additive only; safe to re-run.
CREATE TABLE IF NOT EXISTS event_stories (
  key            text PRIMARY KEY,
  source_url     text NOT NULL,
  title          text,
  angle          text,
  body           text,
  for_you_if     text,
  status         text NOT NULL DEFAULT 'draft',
  note           text,
  source_hash    text,
  prompt_version text,
  model          text,
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  reviewed_at    timestamptz
);
CREATE INDEX IF NOT EXISTS event_stories_source_url_idx ON event_stories (source_url);

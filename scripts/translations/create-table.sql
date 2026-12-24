-- description_translations (see src/db/schema.ts, docs/product/description-translations.md).
-- Additive only; safe to re-run.
CREATE TABLE IF NOT EXISTS description_translations (
  source_hash text PRIMARY KEY,
  source_text text NOT NULL,
  language    text,
  english     text,
  note        text,
  model       text,
  created_at  timestamptz NOT NULL DEFAULT now()
);

import { pgTable, text, date, timestamp, doublePrecision, jsonb, serial, index } from 'drizzle-orm/pg-core';

export const events = pgTable('events', {
  id: text('id').primaryKey(), // hash(sourceUrl + title + startDate)
  title: text('title').notNull(),
  type: text('type').notNull(), // gallery | fair | workshop | performance | auction
  startDate: date('start_date').notNull(),
  endDate: date('end_date'),
  startTime: text('start_time'),
  endTime: text('end_time'),
  venue: text('venue'),
  venueUrl: text('venue_url'), // venue's website
  city: text('city'),
  country: text('country'),
  address: text('address'),
  organiserName: text('organiser_name'), // who runs the event, for credit + link
  organiserUrl: text('organiser_url'),   // organiser's website
  description: text('description'),
  imageUrl: text('image_url'),
  ticketsUrl: text('tickets_url'),
  price: text('price'),
  tags: text('tags').array(),
  sourceUrl: text('source_url').notNull(),
  sourceName: text('source_name').notNull(),
  externalId: text('external_id'),
  scrapedAt: timestamp('scraped_at', { withTimezone: true }).defaultNow().notNull(),

  // --- curation (written by the admin UI, never by the scraper) ---
  status: text('status').notNull().default('published'), // 'published' | 'hidden' | 'pending'

  // Human overrides — null means "use the scraped value above".
  // Merged at read time in toArtEvent(); the scraper never writes these.
  imageUrlOverride: text('image_url_override'),
  titleOverride: text('title_override'),
  descriptionOverride: text('description_override'),

  curatedAt: timestamp('curated_at', { withTimezone: true }), // last manual edit
});

export type Event = typeof events.$inferSelect;
export type NewEvent = typeof events.$inferInsert;

// Per-organiser default image, uploaded via the admin UI (Retool → Vercel Blob).
// Used as a fallback when an event has no image of its own. Keyed by
// `events.source_name` (always set by the parser). Written only by the admin UI,
// never by the scraper.
export const organiserDefaults = pgTable('organiser_defaults', {
  sourceName: text('source_name').primaryKey(), // matches events.source_name
  imageUrl: text('image_url'),                  // hosted default image URL (nullable in prod)
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export type OrganiserDefault = typeof organiserDefaults.$inferSelect;

// Places directory: art venues and organisers, with or without events. Curated
// by hand (never written by the scraper). Events link to a place at READ time by
// matching their venue / organiser name against `name` + `aliases` in the same
// city (see src/lib/places.ts) — no FK on `events`, so adding a place instantly
// links its past and future events. See docs/product/places.md.
export const places = pgTable('places', {
  id: text('id').primaryKey(),                 // = slug at creation; never changes
  slug: text('slug').notNull().unique(),       // URL: /places/<slug>
  name: text('name').notNull(),
  aliases: text('aliases').array(),            // other names events use for this place
  kind: text('kind').notNull(),                // 'venue' | 'organiser' | 'both'
  category: text('category'),                  // gallery | museum | studio | workshop-space | shop | artist-run | collective | other
  description: text('description'),
  imageUrl: text('image_url'),
  address: text('address'),
  city: text('city'),
  country: text('country'),
  lat: doublePrecision('lat'),
  lng: doublePrecision('lng'),
  websiteUrl: text('website_url'),
  instagramUrl: text('instagram_url'),
  openingHours: jsonb('opening_hours').$type<OpeningHours>(), // null = unknown / by appointment
  status: text('status').notNull().default('published'),    // 'published' | 'hidden'
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

/** Weekly hours keyed mon..sun, e.g. { tue: '10:00-18:00' }; a missing day = closed. */
export type OpeningHours = Partial<Record<'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun', string>> & {
  note?: string; // free text, e.g. "By appointment" or "Closed in August"
};

export type Place = typeof places.$inferSelect;
export type NewPlace = typeof places.$inferInsert;

// Newsletter sign-ups from the homepage form. Collect-only for now: nothing
// sends email yet (a sending provider comes later). The email is the key
// (lower-cased), so signing up twice is a no-op. Personal data — see
// docs/SECURITY.md. Added by hand (CREATE TABLE IF NOT EXISTS), see
// docs/product/homepage.md.
export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  email: text('email').primaryKey(),
  source: text('source').notNull(),                         // where they signed up, e.g. 'home'
  consentText: text('consent_text').notNull(),              // the wording they agreed to
  status: text('status').notNull().default('subscribed'),   // 'subscribed' | 'unsubscribed'
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// Messages from the /contact form. Each is stored first, then e-mailed to the
// team via Resend (emailed_at stays null if the send failed, so nothing is
// lost). Personal data — see docs/SECURITY.md. Added by hand
// (CREATE TABLE IF NOT EXISTS), see docs/product/contact.md.
export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  message: text('message').notNull(),
  emailedAt: timestamp('emailed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// Waiting-list sign-ups from /waiting-list (the community launch in
// Portugal). Collect-only, like the newsletter: nothing is e-mailed yet. The
// email is the key (lower-cased); signing up again updates city and
// interests. Personal data — see docs/SECURITY.md. Added by hand
// (CREATE TABLE IF NOT EXISTS), see docs/product/waiting-list.md.
export const waitlistSignups = pgTable('waitlist_signups', {
  email: text('email').primaryKey(),
  city: text('city').notNull(),                             // 'lisbon' | 'porto' | 'elsewhere'
  interests: text('interests').array().notNull().default([]), // e.g. ['drawing', 'ceramics']
  consentText: text('consent_text').notNull(),              // the wording they agreed to
  eventSlugs: text('event_slugs').array().notNull().default([]), // events they said "I'm going" to
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// Editorial "Why it's worth going" stories for event pages, written by
// scripts/stories/generate.ts (or by hand) — see docs/product/event-stories.md.
// One row per organiser page (`source_url`), so every session of a workshop
// shares a story; `title` is set only when one page lists different events.
// Pages are shown while status is 'draft' or 'approved'. The generator never
// touches 'approved'/'hidden' rows or rows with model = 'manual'.
// Added by hand (CREATE TABLE IF NOT EXISTS), like contact_messages.
export const eventStories = pgTable('event_stories', {
  key: text('key').primaryKey(),                 // source_url, or source_url + '#' + lower(title)
  sourceUrl: text('source_url').notNull(),
  title: text('title'),                          // only when the source URL is shared
  angle: text('angle'),
  body: text('body'),                            // null when skipped
  forYouIf: text('for_you_if'),
  status: text('status').notNull().default('draft'), // 'draft' | 'approved' | 'hidden' | 'skipped'
  note: text('note'),                            // why it was skipped / failed checks
  sourceHash: text('source_hash'),               // hash of the source text it was written from
  promptVersion: text('prompt_version'),         // hash of scripts/stories/prompt.md
  model: text('model'),                          // Claude model id, or 'manual'
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
}, (t) => [index('event_stories_source_url_idx').on(t.sourceUrl)]);

// English versions of event descriptions the organiser wrote in another
// language, by scripts/translations/translate.ts (docs/product/description-translations.md).
// Kept apart from `events` because the daily scrape rewrites `events.description`.
// One row per distinct text; `english` is null when there is nothing to show
// (already English, or failed the checks: see `note`).
// Added by hand (CREATE TABLE IF NOT EXISTS), like event_stories.
export const descriptionTranslations = pgTable('description_translations', {
  sourceHash: text('source_hash').primaryKey(),  // translationKey() of source_text
  sourceText: text('source_text').notNull(),
  language: text('language'),                    // of the original, e.g. 'pt'
  english: text('english'),
  note: text('note'),
  model: text('model'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

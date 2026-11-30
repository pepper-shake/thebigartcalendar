import { type Event } from '@/db/schema';

// Last-resort placeholder so no event ever renders imageless.
export const SITE_DEFAULT_IMAGE = '/default-event.svg';

// Organisers with a rotating set of house images (in /public/organisers) instead
// of a single `organiser_defaults` image. Each event gets one picked by its id,
// so it always shows the same picture while neighbouring sessions vary.
// Only a fallback: an event's own (non-screenshot) image always wins.
const HOUSE_DRAWINGS = [1, 2, 3].map((i) => `/organisers/lisbon-drawing-club-${i}.webp`);
const ORGANISER_DEFAULT_SETS: Record<string, string[]> = {
  'Lisbon Drawing Club': HOUSE_DRAWINGS,
  MACS: HOUSE_DRAWINGS,
};

function pickDefault(row: Event, organiserDefaultImage: string | null): string | null {
  const set = ORGANISER_DEFAULT_SETS[row.sourceName];
  if (!set?.length) return organiserDefaultImage;
  const hash = [...row.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 0);
  return set[hash % set.length];
}

// Linktree's auto-thumbnail of a Google Form link is a screenshot of the form
// text, not a picture of the event — treat it as no image. Real uploaded posters
// keep their own filenames and don't carry Google's "-w1200-h630-p" resize tag.
export function isFormScreenshot(url: string | null | undefined): boolean {
  return !!url && /linktr\.ee\/.*-w1200-h630-p\.\w+$/.test(url);
}

// The image fallback ladder, as an ordered, deduped list of candidate URLs:
//   admin override → scraped image → organiser default → site placeholder
//
// Returned as a list (not a single URL) so the client can advance to the next
// candidate when one fails to load — a non-null but dead scraped URL (e.g. a
// source deletes its image) then falls through to the organiser default instead
// of showing a broken image. The organiser default is uploaded via the admin UI
// and stored in `organiser_defaults`, joined in at read time (see getAllEvents).
export function eventImageCandidates(
  row: Event,
  organiserDefaultImage: string | null,
): string[] {
  const list = [
    row.imageUrlOverride,
    isFormScreenshot(row.imageUrl) ? null : row.imageUrl,
    pickDefault(row, organiserDefaultImage),
    SITE_DEFAULT_IMAGE,
  ].filter((u): u is string => !!u);
  return [...new Set(list)];
}

// First (best) candidate — the image to render initially / server-side.
export function resolveEventImage(
  row: Event,
  organiserDefaultImage: string | null,
): string {
  return eventImageCandidates(row, organiserDefaultImage)[0];
}

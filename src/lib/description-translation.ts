import { createHash } from 'crypto';

// Shared by the translator (scripts/translations/translate.ts) and the read
// path (src/db/queries.ts), so both agree on which text a translation belongs
// to. See docs/product/description-translations.md.

/** The session line the Artlier parser puts before the organiser's own text.
 *  Already English, and different on every date of a course. */
const SESSION_LINE = /^Session \d+ of \d+\.[^\n]*(?:\n+|$)/;

/** A description as its English session line (may be empty) and the
 *  organiser's text, which every date of a workshop shares. */
export function splitDescription(description: string): { prefix: string; body: string } {
  const prefix = description.match(SESSION_LINE)?.[0] ?? '';
  return { prefix, body: description.slice(prefix.length).trim() };
}

/** The key a translation is stored under. */
export function translationKey(body: string): string {
  return createHash('sha256').update(body).digest('hex').slice(0, 32);
}

/** The description with the organiser's text in English, when we have it. */
export function englishDescription(description: string | null, translations: ReadonlyMap<string, string>): string | null {
  if (!description || translations.size === 0) return description;
  const { prefix, body } = splitDescription(description);
  const english = translations.get(translationKey(body));
  return english ? prefix + english : description;
}

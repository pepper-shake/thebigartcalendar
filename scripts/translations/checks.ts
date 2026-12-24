// Pure checks around the translator: docs/product/description-translations.md.

// Common English words that aren't also everyday Portuguese words (so no "a",
// "as", "do", "no").
const ENGLISH_WORDS = new Set(
  'the of and to with you your is are this in from will we our by at on it an or be that for'.split(' '),
);

/** English prose is roughly a third such words, Portuguese close to none. */
const ENGLISH_SHARE = 0.12;

/** Whether a text is clearly English already, so it is never sent to Claude.
 *  Short English fragments can miss; Claude then answers "en" once and that is
 *  remembered. */
export function looksEnglish(text: string): boolean {
  const words = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  if (!words.length) return true;
  return words.filter((w) => ENGLISH_WORDS.has(w)).length / words.length >= ENGLISH_SHARE;
}

const numbers = (s: string) => new Set((s.match(/\d+/g) ?? []).map(Number));

/** Reasons not to publish a translation (empty when it's fine). */
export function translationProblems(source: string, english: string): string[] {
  const problems: string[] = [];
  if (!english.trim()) return ['The translation is empty.'];
  const from = numbers(source);
  const to = numbers(english);
  const missing = [...from].filter((n) => !to.has(n));
  const added = [...to].filter((n) => !from.has(n));
  if (missing.length) problems.push(`Numbers missing from the translation: ${missing.join(', ')}.`);
  if (added.length) problems.push(`Numbers that are not in the original: ${added.join(', ')}.`);
  const ratio = english.length / source.length;
  if (source.length >= 200 && (ratio < 0.6 || ratio > 1.6))
    problems.push(`The translation is ${Math.round(ratio * 100)}% of the original's length: translate everything, add nothing.`);
  if (source.length >= 200 && !looksEnglish(english)) problems.push('The translation is not in English.');
  return problems;
}

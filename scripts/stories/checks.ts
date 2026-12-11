// Deterministic checks a generated story must pass before it's saved
// (docs/product/event-stories.md). The fact check by Claude runs after these.

/** The prompt file without HTML comments (what Claude actually sees). */
export function promptText(raw: string): string {
  return raw.replace(/<!--[\s\S]*?-->/g, '').trim();
}

/** Bullet lines under "## Banned" in the prompt file, lower-cased. */
export function bannedPhrases(prompt: string): string[] {
  const m = promptText(prompt).match(/^## Banned\s*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m);
  if (!m) return [];
  return m[1]
    .split('\n')
    .map((l) => l.match(/^\s*[-*]\s+(.+?)\s*$/)?.[1])
    .filter((x): x is string => !!x)
    .map((x) => x.toLowerCase());
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
/** Digit runs, ignoring separators: "10:00" → ["10","00"], "4 mm" → ["4"]. */
const numbers = (s: string) => s.match(/\d+/g) ?? [];
// Curly quotes → straight, so "don’t miss" matches the banned "don't miss".
const norm = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'");

export type Draft = { body: string; forYouIf: string };

/** Problems with a draft, in words Claude can act on; empty means it passes. */
export function checkDraft(d: Draft, source: string, banned: string[]): string[] {
  const problems: string[] = [];
  const n = words(d.body);
  if (n < 45) problems.push(`The story is ${n} words; write 60–110.`);
  if (n > 130) problems.push(`The story is ${n} words; cut it to 60–110.`);
  if (words(d.forYouIf) > 25) problems.push('The "For you if" line is too long; keep it under 20 words.');
  if (/^\s*for you if/i.test(d.forYouIf)) problems.push('The "For you if" line must not repeat the words "For you if".');
  if (/!/.test(d.body + d.forYouIf)) problems.push('Remove the exclamation marks.');

  const text = norm(`${d.body} ${d.forYouIf}`);
  for (const b of banned) if (text.includes(norm(b))) problems.push(`Don't use the phrase "${b}".`);

  const sourceNumbers = new Set(numbers(source));
  const unsupported = [...new Set(numbers(`${d.body} ${d.forYouIf}`))].filter((x) => !sourceNumbers.has(x));
  if (unsupported.length) {
    problems.push(`These numbers don't appear in the source: ${unsupported.join(', ')}. Use only numbers from the source.`);
  }
  return problems;
}

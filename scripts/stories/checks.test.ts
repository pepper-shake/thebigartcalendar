import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'fs';
import { bannedPhrases, checkDraft } from './checks';

// Run: npx tsx --test scripts/stories/checks.test.ts

const banned = bannedPhrases(readFileSync('scripts/stories/prompt.md', 'utf8'));
const body = (n: number, extra = '') => `${'word '.repeat(n)}${extra}`.trim();

test('banned list is read from prompt.md', () => {
  assert.ok(banned.includes('vibrant'));
  assert.ok(banned.includes("don't miss"));
  assert.ok(!banned.some((b) => b.includes('example')));
});

test('checkDraft: length, banned phrases, numbers not in the source', () => {
  const ok = { body: body(70, 'Three hours with 4 mm needles.'), forYouIf: 'you knit.' };
  assert.deepEqual(checkDraft(ok, 'Agulhas de 4mm', banned), []);
  assert.match(checkDraft({ ...ok, body: body(20) }, '', banned)[0], /20 words/);
  assert.match(checkDraft({ ...ok, body: body(70, 'Don’t miss it.') }, '', banned).join(), /don't miss/);
  assert.match(checkDraft({ ...ok, body: body(70, 'Only 12 places.') }, 'Agulhas de 4mm', banned).join(), /numbers.*12/);
  assert.match(checkDraft({ ...ok, forYouIf: 'For you if you knit' }, '4', banned).join(), /repeat/);
});

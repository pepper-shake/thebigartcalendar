import { test } from 'node:test';
import assert from 'node:assert/strict';
import { replyText } from './claude';

// Run: npx tsx --test scripts/lib/claude.test.ts

type Msg = Parameters<typeof replyText>[0];
const msg = (content: unknown[], stop_reason = 'end_turn') => ({ content, stop_reason }) as Msg;

test('reads the text after a thinking block', () => {
  assert.equal(replyText(msg([{ type: 'thinking', thinking: '', signature: 's' }, { type: 'text', text: ' [] ' }])), '[]');
});

test('an incomplete or declined reply is an error, not an empty result', () => {
  assert.throws(() => replyText(msg([{ type: 'text', text: '[{' }], 'max_tokens')), /cut off/);
  assert.throws(() => replyText(msg([], 'refusal')), /declined/);
});

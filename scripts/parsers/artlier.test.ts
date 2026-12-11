import { test } from 'node:test';
import assert from 'node:assert/strict';
import { plain } from './artlier';

// Run: npx tsx --test scripts/parsers/artlier.test.ts

test('plain: drops Squarespace JSON script blocks, keeps the text', () => {
  const html =
    '<div class="sqs-text-block-container"><script class="TextAttributes-props" type="application/json">' +
    '[ { "shape": "underline", "isAnimationEnabled": false } ]</script>' +
    '<div class="sqs-html-content"><p>Há peças que contam histórias.</p><p>O Kintsugi &amp; o ouro.</p></div></div>';
  assert.equal(plain(html), 'Há peças que contam histórias.\nO Kintsugi & o ouro.');
});

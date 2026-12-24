import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'fs';
import { CLAUDE_READ_SOURCES, wants, type StoryRow } from './wants';

// Run: npx tsx --test scripts/stories/wants.test.ts

const row = (r: Partial<StoryRow> = {}): StoryRow => ({ key: 'k', status: 'draft', model: 'claude', source_hash: 'old', prompt_version: 'v1', ...r });
const claude = { claudeRead: true, promptVersion: 'v1' };
const structured = { claudeRead: false, promptVersion: 'v1' };

test('a page without a story gets one', () => {
  assert.equal(wants(undefined, 'new', claude), true);
  assert.equal(wants(undefined, 'new', structured), true);
});

test('changed text: rewritten for structured sources, not for Claude-read ones', () => {
  assert.equal(wants(row(), 'new', structured), true);
  assert.equal(wants(row(), 'old', structured), false);
  assert.equal(wants(row(), 'new', claude), false);
  assert.equal(wants(row({ status: 'skipped' }), 'new', claude), false);
});

test('a page that was too thin still gets its first attempt', () => {
  assert.equal(wants(row({ status: 'skipped', model: 'none' }), 'new', claude), true);
  assert.equal(wants(row({ status: 'skipped', model: 'none' }), 'old', claude), false);
});

test('--only and --redo rewrite, but never reviewed or hand-written stories', () => {
  assert.equal(wants(row({ status: 'skipped' }), 'old', { ...claude, force: true }), true);
  assert.equal(wants(row(), 'old', { ...claude, promptVersion: 'v2', redo: true }), true);
  assert.equal(wants(row(), 'old', { ...claude, redo: true }), false);
  for (const r of [row({ model: 'manual' }), row({ status: 'approved' }), row({ status: 'hidden' })])
    assert.equal(wants(r, 'new', { ...claude, force: true, redo: true, promptVersion: 'v2' }), false);
});

test('CLAUDE_READ_SOURCES matches the parsers that use extractEventsFromHtml', () => {
  const found = readdirSync('scripts/parsers')
    .filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'))
    .map((f) => ({ f, src: readFileSync(`scripts/parsers/${f}`, 'utf8') }))
    .filter(({ src }) => src.includes('extractEventsFromHtml('))
    .map(({ f, src }) => (src.match(/sourceName: '([^']+)'/) ?? src.match(/const ORGANISER = '([^']+)'/))?.[1] ?? `no sourceName in ${f}`);
  assert.deepEqual(found.sort(), [...CLAUDE_READ_SOURCES].sort());
});

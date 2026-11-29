import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { brake, listing, sweepStale, type Query } from './stale';

// Run: npx tsx --test scripts/lib/stale.test.ts (in-memory PGlite, no DB needed).

test('brake: incomplete listing, empty run, or hiding more than the source lists', () => {
  assert.match(brake(listing('S', [{ id: 'a' }], ['https://x/1']), 1)!, /incomplete/);
  assert.match(brake(listing('S', []), 1)!, /0 events/);
  assert.match(brake(listing('S', [{ id: 'a' }]), 2)!, /would hide 2/);
  assert.equal(brake(listing('S', [{ id: 'a' }]), 1), null); // 1 of 2 upcoming rows = half: go
  assert.equal(brake(listing('S', [{ id: 'a' }, { id: 'b' }]), 0), null);
});

async function db() {
  const pg = new PGlite();
  await pg.exec(`create table events (
    id text primary key, title text not null, start_date date not null,
    source_name text not null, source_url text, external_id text,
    status text not null default 'published', curated_at timestamptz,
    title_override text, description_override text, image_url_override text)`);
  const q: Query = async (text, params) => (await pg.query(text, params)).rows as Record<string, unknown>[];
  return { pg, q };
}

// One row of source 'S'; `col`/`val` sets one more column (a raw SQL value).
const row = (id: string, start: string, col?: string, val?: string) =>
  `insert into events (id, title, start_date, source_name, source_url${col ? `, ${col}` : ''})
   values ('${id}', 'T ${id}', '${start}', 'S', 'https://s/${id}'${col ? `, ${val}` : ''})`;

test('sweep hides only unlisted, future, uncurated, non-manual published rows of the source', async () => {
  const { pg, q } = await db();
  for (const sql of [
    row('kept', '2026-12-05'), // still listed
    row('gone', '2026-12-05'), // removed by the organiser → hidden
    row('today', '2026-11-29'), // starts today → left to expire
    row('past', '2026-11-01'), // past → untouched
    row('curated', '2026-12-06', 'curated_at', 'now()'),
    row('override', '2026-12-06', 'title_override', "'Fixed'"),
    row('manual', '2026-12-06', 'external_id', "'manual:amazonas'"),
    row('hidden', '2026-12-06', 'status', "'hidden'"),
    row('pending', '2026-12-06', 'status', "'pending'"),
    `insert into events (id, title, start_date, source_name) values ('other', 'O', '2026-12-05', 'Other')`,
  ]) await pg.exec(sql);

  const res = await sweepStale(q, listing('S', [{ id: 'kept' }, { id: 'new' }]), { today: '2026-11-29' });
  assert.deepEqual(res.stale.map((r) => r.id), ['gone']);
  assert.equal(res.hidden, 1);

  const status = Object.fromEntries(
    (await pg.query<{ id: string; status: string }>('select id, status from events')).rows.map((r) => [r.id, r.status]),
  );
  assert.deepEqual(status, {
    kept: 'published', gone: 'hidden', today: 'published', past: 'published', curated: 'published',
    override: 'published', manual: 'published', hidden: 'hidden', pending: 'pending', other: 'published',
  });
  assert.equal((await pg.query('select 1 from events')).rows.length, 10); // nothing deleted
});

test('dry run and brake hide nothing', async () => {
  const { pg, q } = await db();
  for (const id of ['a', 'b', 'c']) await pg.exec(row(id, '2026-12-10'));

  const dry = await sweepStale(q, listing('S', [{ id: 'a' }, { id: 'b' }]), { today: '2026-11-29', dryRun: true });
  assert.equal(dry.stale.length, 1);
  assert.equal(dry.hidden, 0);

  // Source suddenly lists one event while two rows would go: brake.
  const braked = await sweepStale(q, listing('S', [{ id: 'a' }]), { today: '2026-11-29' });
  assert.match(braked.skipped!, /would hide 2/);
  assert.equal(braked.hidden, 0);

  const empty = await sweepStale(q, listing('S', []), { today: '2026-11-29' });
  assert.match(empty.skipped!, /0 events/);

  const published = await pg.query("select 1 from events where status = 'published'");
  assert.equal(published.rows.length, 3);
});

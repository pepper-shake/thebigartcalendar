import type { NewEvent } from '../../src/db/schema';

// Stale-row sweep. The upsert only ever inserts/updates, so when an organiser
// removes or retitles an upcoming event, our old row would stay published
// forever. Parsers whose source lists *every* upcoming event (structured data:
// JSON-LD, Shopify/WooCommerce/Big Cartel JSON, a Google Form, a Linktree)
// opt in by returning a Listing from run(); after a successful run, upcoming
// rows of that source the run didn't return are set to status='hidden'.
//
// Never for LLM page-extraction sources (a flaky read would hide real events).
// It's a separate, explicit UPDATE — never part of the upsert's set block — and:
//   - only touches published rows starting after today (ongoing/same-day rows
//     are left to expire; parsers drop multi-day events that already started);
//   - never touches rows a human curated (curated_at or any *_override set) or
//     hand-entered rows (external_id 'manual:…', which can share a source_name);
//   - never un-hides and never deletes (undo: set status back to 'published');
//   - brakes (hides nothing) when the run returned no events, part of the
//     listing couldn't be read, or it would hide more rows than the source
//     still lists (i.e. more than half the source's upcoming rows).
// Auto-hidden rows are recognisable in Retool: status 'hidden', curated_at NULL.

/** Every upcoming event a source lists right now, as returned by an opted-in parser. */
export interface Listing {
  sourceName: string;
  ids: string[];
  /** Why part of the listing couldn't be read (a detail page failed…). Set → no sweep. */
  incomplete?: string;
}

/** Build a parser's Listing; `skipped` lists the items it couldn't read. */
export function listing(sourceName: string, events: Pick<NewEvent, 'id'>[], skipped: string[] = []): Listing {
  return {
    sourceName,
    ids: events.map((e) => e.id),
    incomplete: skipped.length ? `${skipped.length} item(s) unreadable: ${skipped.join(', ')}` : undefined,
  };
}

export interface StaleRow {
  id: string;
  title: string;
  start_date: string;
  source_url: string | null;
}

export type Query = (text: string, params: unknown[]) => Promise<Record<string, unknown>[]>;

/** Pure brake decision: null = go ahead, else the reason to hide nothing. */
export function brake(l: Listing, stale: number): string | null {
  if (l.incomplete) return `listing incomplete (${l.incomplete})`;
  if (l.ids.length === 0) return 'run returned 0 events';
  if (stale > l.ids.length) return `would hide ${stale} row(s) but the source lists only ${l.ids.length}`;
  return null;
}

const FIND_STALE = `
  select id, title, start_date::text as start_date, source_url
  from events
  where source_name = $1
    and status = 'published'
    and start_date > $2::date
    and not (id = any($3::text[]))
    and curated_at is null
    and title_override is null
    and description_override is null
    and image_url_override is null
    and coalesce(external_id, '') not like 'manual:%'
  order by start_date, title`;

// Repeats the guards, so a row curated between the select and the update is left alone.
const HIDE = `
  update events set status = 'hidden'
  where id = any($1::text[])
    and status = 'published'
    and curated_at is null
    and title_override is null
    and description_override is null
    and image_url_override is null`;

export interface SweepResult {
  stale: StaleRow[];
  hidden: number;
  skipped: string | null;
}

/**
 * Find (and unless `dryRun`, hide) a source's stale upcoming rows. Logs what
 * it did; emits a GitHub Actions warning when the brake trips.
 */
export async function sweepStale(
  q: Query,
  l: Listing,
  { dryRun = false, today = new Date().toISOString().split('T')[0] } = {},
): Promise<SweepResult> {
  const stale = (await q(FIND_STALE, [l.sourceName, today, l.ids])) as unknown as StaleRow[];
  const tag = `[stale] ${l.sourceName}`;
  if (stale.length === 0) {
    console.log(`${tag}: nothing stale`);
    return { stale, hidden: 0, skipped: null };
  }

  const reason = brake(l, stale.length);
  const verb = reason ? 'would hide (brake on — skipped)' : dryRun ? 'would hide (dry run)' : 'hiding';
  console.log(`${tag}: ${verb} ${stale.length} upcoming row(s) no longer listed:`);
  for (const r of stale) console.log(`  ${r.start_date}  ${r.title}  ${r.source_url ?? ''}  (id ${r.id})`);

  if (reason) {
    console.warn(`${tag}: brake — ${reason}; hid nothing`);
    if (process.env.GITHUB_ACTIONS) {
      console.log(`::warning title=${l.sourceName}: stale sweep skipped::${reason}. Check the source; hide by hand in Retool if needed.`);
    }
    return { stale, hidden: 0, skipped: reason };
  }
  if (dryRun) return { stale, hidden: 0, skipped: null };

  const hidden = (await q(`${HIDE} returning id`, [stale.map((r) => r.id)])).length;
  console.log(`${tag}: hid ${hidden} row(s). Undo: set status='published' for those ids.`);
  return { stale, hidden, skipped: null };
}

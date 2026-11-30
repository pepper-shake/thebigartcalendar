import type { Query } from './stale';

// Duplicate-row sweep. The dedup id hashes sourceUrl + title + startDate, so
// when an organiser renames an event (same form/page, same date and time) the
// next scrape inserts a second row and the old one stays published — e.g.
// Lisbon Drawing Club's form went "#193 Fab Lab" → "#193 Drag at FAB LAB" →
// "#194 Drag at FAB LAB": three rows for one session.
//
// After every run, rows of one source that share source_url + start_date +
// start_time + venue count as one event: the newest scrape (the organiser's
// current wording) stays and the older copies get status='hidden'. Unlike the
// stale sweep this needs no Listing, so it covers LLM sources too — it only
// ever hides a row that has a live twin. Guards:
//   - published, not-yet-ended rows only; never un-hides or deletes;
//   - start_time must be set (an untimed row on a shared listing page could be
//     a different event) and source_url must be set;
//   - a human-curated row (curated_at or any *_override) is never hidden, and
//     if a group has one it's the keeper; hand-entered 'manual:' rows are skipped;
//   - brake: hides nothing (warns) if it would hide more than MAX_HIDE rows.
// Undo: set status='published' (and curated_at, so it isn't hidden again).

const MAX_HIDE = 25;

const CURATED = `(curated_at is not null or title_override is not null
  or description_override is not null or image_url_override is not null)`;

const FIND_DUPES = `
  with ranked as (
    select id, title, source_name, start_date::text as start_date, ${CURATED} as curated,
           row_number() over (
             partition by source_name, source_url, start_date, start_time, coalesce(venue, '')
             order by ${CURATED} desc, scraped_at desc, id
           ) as rn,
           first_value(title) over (
             partition by source_name, source_url, start_date, start_time, coalesce(venue, '')
             order by ${CURATED} desc, scraped_at desc, id
           ) as kept_title
    from events
    where status = 'published'
      and coalesce(end_date, start_date) >= $1::date
      and source_url is not null
      and start_time is not null
      and coalesce(external_id, '') not like 'manual:%'
  )
  select id, title, source_name, start_date, kept_title
  from ranked where rn > 1 and not curated
  order by source_name, start_date, title`;

// Repeats the guards, so a row curated between the select and the update is left alone.
const HIDE = `
  update events set status = 'hidden'
  where id = any($1::text[]) and status = 'published' and not ${CURATED}
  returning id`;

export interface DupeRow {
  id: string;
  title: string;
  source_name: string;
  start_date: string;
  kept_title: string;
}

/** Find (and unless `dryRun`, hide) older copies of retitled events. */
export async function sweepDuplicates(
  q: Query,
  { dryRun = false, today = new Date().toISOString().split('T')[0] } = {},
): Promise<{ dupes: DupeRow[]; hidden: number }> {
  const dupes = (await q(FIND_DUPES, [today])) as unknown as DupeRow[];
  if (dupes.length === 0) {
    console.log('[dupes] nothing to hide');
    return { dupes, hidden: 0 };
  }

  const brake = dupes.length > MAX_HIDE;
  const verb = brake ? 'would hide (brake on — skipped)' : dryRun ? 'would hide (dry run)' : 'hiding';
  console.log(`[dupes] ${verb} ${dupes.length} older copy/copies of retitled events:`);
  for (const r of dupes) {
    console.log(`  ${r.source_name}  ${r.start_date}  "${r.title}"  → kept "${r.kept_title}"  (id ${r.id})`);
  }

  if (brake) {
    const reason = `${dupes.length} duplicates is more than the ${MAX_HIDE} limit — check for a parser change`;
    console.warn(`[dupes] brake — ${reason}; hid nothing`);
    if (process.env.GITHUB_ACTIONS) console.log(`::warning title=Duplicate sweep skipped::${reason}`);
    return { dupes, hidden: 0 };
  }
  if (dryRun) return { dupes, hidden: 0 };

  const hidden = (await q(HIDE, [dupes.map((r) => r.id)])).length;
  console.log(`[dupes] hid ${hidden} row(s). Undo: set status='published' (+ curated_at) for those ids.`);
  return { dupes, hidden };
}

// Writes the "Why it's worth going" story for every upcoming organiser page
// that doesn't have one yet — docs/product/event-stories.md.
//
//   npm run stories:generate                 # new pages only (max 40 per run)
//   npm run stories:generate -- --limit 300  # first run / backfill
//   npm run stories:generate -- --redo       # also rewrite drafts written with an older prompt.md
//   npm run stories:generate -- --dry        # print, don't save
//   npm run stories:generate -- --only <source_url>   # (re)write one page, even if it has a draft
//
// Needs DATABASE_URL and ANTHROPIC_API_KEY. Runs daily after the scrape
// (.github/workflows/scrape.yml); a failure there never turns the run red.
import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import Anthropic from '@anthropic-ai/sdk';
import { neon } from '@neondatabase/serverless';
import { MANUAL_STORIES } from './manual';
import { CLAUDE_READ_SOURCES, wants, type StoryRow } from './wants';
import { bannedPhrases, checkDraft, promptText, type Draft } from './checks';
import { PORTUGAL_ONLY_MODE, VISIBLE_COUNTRIES } from '../../src/config/feature-flags';

const MODEL = 'claude-opus-5-5';
/** Below this many characters of description, a page is too thin for a story. */
const MIN_SOURCE_CHARS = 200;
const CONCURRENCY = 4;

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(`--${name}`);
const opt = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const LIMIT = Number(opt('limit') ?? 40);
const DRY = flag('dry');
const REDO = flag('redo');
const ONLY = opt('only');

const sql = neon(process.env.DATABASE_URL!);
const anthropic = new Anthropic();
// Run from the repo root (npm scripts and CI do).
const rawPrompt = readFileSync('scripts/stories/prompt.md', 'utf8');
const PROMPT = promptText(rawPrompt);
const BANNED = bannedPhrases(rawPrompt);
const PROMPT_VERSION = hash(PROMPT);

function hash(s: string): string {
  return createHash('sha1').update(s).digest('hex').slice(0, 12);
}

type EventRow = {
  title: string;
  type: string;
  start_date: string;
  start_time: string | null;
  end_time: string | null;
  venue: string | null;
  city: string | null;
  address: string | null;
  organiser_name: string | null;
  price: string | null;
  source_url: string;
  source_name: string | null;
  d: string | null;
};

/** One story per organiser page; per title when a page lists different events. */
type Page = { key: string; sourceUrl: string; title: string | null; events: EventRow[] };

function groupPages(rows: EventRow[]): Page[] {
  const byUrl = new Map<string, EventRow[]>();
  for (const r of rows) byUrl.set(r.source_url, [...(byUrl.get(r.source_url) ?? []), r]);
  const pages: Page[] = [];
  for (const [url, events] of byUrl) {
    const titles = [...new Set(events.map((e) => e.title.toLowerCase()))];
    if (titles.length === 1) pages.push({ key: url, sourceUrl: url, title: null, events });
    else
      for (const t of titles)
        pages.push({ key: `${url}#${t}`, sourceUrl: url, title: events.find((e) => e.title.toLowerCase() === t)!.title, events: events.filter((e) => e.title.toLowerCase() === t) });
  }
  return pages;
}

/** The text a story may draw facts from. Dates are left out on purpose: one
 *  story serves every session. */
function sourceOf(p: Page): { text: string; description: string; hash: string } {
  const e = p.events[0];
  const description = p.events.map((x) => x.d ?? '').sort((a, b) => b.length - a.length)[0].trim();
  const times = [...new Set(p.events.map((x) => (x.start_time ? `${x.start_time}${x.end_time ? `–${x.end_time}` : ''}` : '')).filter(Boolean))];
  const lines = [
    `Title: ${e.title}`,
    `Type: ${e.type}`,
    e.organiser_name && `Organiser: ${e.organiser_name}`,
    e.venue && `Venue: ${e.venue}`,
    (e.address || e.city) && `Where: ${[e.address, e.city].filter(Boolean).join(', ')}`,
    e.price && `Price: ${e.price}`,
    times.length && `Session times: ${times.join(', ')}`,
    `Sessions listed: ${p.events.length}`,
    '',
    'Description from the organiser:',
    description,
  ];
  const text = lines.filter((l): l is string => typeof l === 'string').join('\n');
  // New sessions (times, count) don't count as a change; the content does.
  const contentHash = hash([e.title, e.organiser_name, e.venue, e.price, description].join('\n'));
  return { text, description, hash: contentHash };
}

const STORY_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['skip', 'skipReason', 'angle', 'body', 'forYouIf'],
  properties: {
    skip: { type: 'boolean', description: 'true when the source is too thin for a specific story' },
    skipReason: { type: 'string', description: 'why it was skipped; empty otherwise' },
    angle: { type: 'string', description: 'the one angle taken, in a few words' },
    body: { type: 'string', description: 'the story, 60–110 words; empty when skipped' },
    forYouIf: { type: 'string', description: 'finishes "For you if …", without those words; empty when skipped' },
  },
} as const;

const CHECK_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['ok', 'problems'],
  properties: {
    ok: { type: 'boolean' },
    problems: { type: 'array', items: { type: 'string' }, description: 'each unsupported or wrong claim, quoted, with what the source says' },
  },
} as const;

type StoryOut = Draft & { skip: boolean; skipReason: string; angle: string };

// Token use across the run, for the cost line in the log (Opus 5.5: $4 / $20 per million).
const usage = { input: 0, output: 0 };

function jsonOf<T>(msg: Anthropic.Message): T {
  usage.input += msg.usage.input_tokens + (msg.usage.cache_read_input_tokens ?? 0) + (msg.usage.cache_creation_input_tokens ?? 0);
  usage.output += msg.usage.output_tokens;
  if (msg.stop_reason === 'refusal') throw new Error('refused');
  if (msg.stop_reason === 'max_tokens') throw new Error('hit max_tokens');
  const text = msg.content.find((b): b is Anthropic.TextBlock => b.type === 'text')?.text;
  if (!text) throw new Error('no text in response');
  return JSON.parse(text) as T;
}

/** Claude reads the story against the source and lists unsupported claims. */
async function factCheck(source: string, d: Draft): Promise<string[]> {
  const msg = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 16000,
    output_config: { effort: 'low', format: { type: 'json_schema', schema: CHECK_SCHEMA } },
    system:
      'You fact-check short event stories against their source. A story may translate and paraphrase the source, ' +
      'and may include a one-line, generally known definition of a technique. Every other claim about the event, ' +
      'the people, the place, materials, numbers, durations or outcomes must be supported by the source. ' +
      'Specific dates, days of the week and start times must not appear. Report each problem; ok is true only when there are none.',
    messages: [
      {
        role: 'user',
        content: `<source>\n${source}\n</source>\n\n<story>\n${d.body}\n\nFor you if ${d.forYouIf}\n</story>`,
      },
    ],
  });
  const r = jsonOf<{ ok: boolean; problems: string[] }>(msg);
  return r.ok ? [] : r.problems.length ? r.problems : ['The fact check failed without naming a problem.'];
}

/** Write a story; on failed checks, one rewrite with the problems as feedback. */
async function write(source: string): Promise<{ story?: StoryOut; skipped?: string }> {
  const messages: Anthropic.MessageParam[] = [
    { role: 'user', content: `Write the story for this event.\n\n<source>\n${source}\n</source>` },
  ];
  for (let attempt = 1; attempt <= 2; attempt++) {
    const msg = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 16000,
      system: PROMPT,
      output_config: { effort: 'medium', format: { type: 'json_schema', schema: STORY_SCHEMA } },
      messages,
    });
    const out = jsonOf<StoryOut>(msg);
    if (out.skip) return { skipped: `model skipped: ${out.skipReason}` };
    const problems = checkDraft(out, source, BANNED);
    if (!problems.length) problems.push(...(await factCheck(source, out)));
    if (!problems.length) return { story: out };
    if (attempt === 2) return { skipped: `failed checks: ${problems.join(' | ')}` };
    // Pass the whole reply back (thinking blocks included), then the fixes.
    messages.push({ role: 'assistant', content: msg.content });
    messages.push({ role: 'user', content: `Rewrite it, fixing these problems:\n- ${problems.join('\n- ')}` });
  }
  throw new Error('unreachable');
}

async function save(p: Page, values: { angle?: string; body?: string; forYouIf?: string; status: 'draft' | 'skipped'; note?: string; sourceHash: string; model: string }) {
  if (DRY) return;
  // The WHERE guard means a row someone approved, hid or wrote by hand is never overwritten.
  await sql`
    INSERT INTO event_stories (key, source_url, title, angle, body, for_you_if, status, note, source_hash, prompt_version, model)
    VALUES (${p.key}, ${p.sourceUrl}, ${p.title}, ${values.angle ?? null}, ${values.body ?? null}, ${values.forYouIf ?? null},
            ${values.status}, ${values.note ?? null}, ${values.sourceHash}, ${PROMPT_VERSION}, ${values.model})
    ON CONFLICT (key) DO UPDATE SET
      title = EXCLUDED.title, angle = EXCLUDED.angle, body = EXCLUDED.body, for_you_if = EXCLUDED.for_you_if,
      status = EXCLUDED.status, note = EXCLUDED.note, source_hash = EXCLUDED.source_hash,
      prompt_version = EXCLUDED.prompt_version, model = EXCLUDED.model, updated_at = now()
    WHERE event_stories.status IN ('draft', 'skipped') AND coalesce(event_stories.model, '') <> 'manual'`;
}

async function seedManual() {
  if (DRY) return;
  for (const s of MANUAL_STORIES) {
    const key = s.title ? `${s.sourceUrl}#${s.title.toLowerCase()}` : s.sourceUrl;
    await sql`
      INSERT INTO event_stories (key, source_url, title, angle, body, for_you_if, status, model)
      VALUES (${key}, ${s.sourceUrl}, ${s.title ?? null}, ${s.angle}, ${s.body}, ${s.forYouIf}, 'draft', 'manual')
      ON CONFLICT (key) DO NOTHING`;
  }
}

/** A rewrite that came to nothing: keep the story on the site, and remember the
 *  text it was tried with so the next run doesn't pay for it again. */
async function keepOld(p: Page, sourceHash: string, note: string) {
  if (DRY) return;
  await sql`
    UPDATE event_stories SET source_hash = ${sourceHash}, note = ${`kept the earlier story; ${note}`}
    WHERE key = ${p.key} AND status = 'draft' AND coalesce(model, '') <> 'manual'`;
}

async function main() {
  await seedManual();
  const rows = (await sql`
    SELECT coalesce(title_override, title) AS title, type, start_date::text, start_time, end_time, venue, city, address,
           organiser_name, price, source_url, source_name, coalesce(description_override, description) AS d
    FROM events
    WHERE status = 'published' AND coalesce(end_date, start_date) >= current_date
      AND (${!PORTUGAL_ONLY_MODE} OR lower(country) = ANY(${VISIBLE_COUNTRIES.map((c) => c.toLowerCase())}))
    ORDER BY start_date`) as EventRow[];
  const existing = new Map(((await sql`SELECT key, status, model, source_hash, prompt_version FROM event_stories`) as StoryRow[]).map((r) => [r.key, r]));

  const todo = groupPages(rows)
    .filter((p) => !ONLY || p.sourceUrl === ONLY)
    .map((p) => ({ p, src: sourceOf(p) }))
    .map((x) => ({ ...x, sourceHash: x.src.hash }))
    .filter((x) =>
      wants(existing.get(x.p.key), x.sourceHash, {
        claudeRead: x.p.events.some((e) => CLAUDE_READ_SOURCES.has(e.source_name ?? '')),
        promptVersion: PROMPT_VERSION,
        redo: REDO,
        force: Boolean(ONLY),
      }),
    );
  const hasDraft = (p: Page) => existing.get(p.key)?.status === 'draft';

  const thin = todo.filter((x) => x.src.description.length < MIN_SOURCE_CHARS);
  const rich = todo.filter((x) => x.src.description.length >= MIN_SOURCE_CHARS).slice(0, LIMIT);
  console.log(`[stories] prompt ${PROMPT_VERSION}; ${todo.length} pages need a story: ${thin.length} too thin, writing ${rich.length} (limit ${LIMIT})${DRY ? ' — dry run' : ''}`);

  for (const x of thin) {
    const note = `thin source (${x.src.description.length} chars)`;
    if (hasDraft(x.p)) await keepOld(x.p, x.sourceHash, note);
    else await save(x.p, { status: 'skipped', note, sourceHash: x.sourceHash, model: 'none' });
  }

  const tally = { written: 0, skipped: 0, errors: 0 };
  let next = 0;
  await Promise.all(
    Array.from({ length: CONCURRENCY }, async () => {
      while (next < rich.length) {
        const x = rich[next++];
        try {
          const r = await write(x.src.text);
          if (r.story) {
            await save(x.p, { angle: r.story.angle, body: r.story.body, forYouIf: r.story.forYouIf, status: 'draft', sourceHash: x.sourceHash, model: MODEL });
            tally.written++;
            console.log(`\n✓ ${x.p.key}\n  [${r.story.angle}] ${r.story.body}\n  For you if ${r.story.forYouIf}`);
          } else {
            if (hasDraft(x.p)) await keepOld(x.p, x.sourceHash, r.skipped ?? '');
            else await save(x.p, { status: 'skipped', note: r.skipped, sourceHash: x.sourceHash, model: MODEL });
            tally.skipped++;
            console.log(`\n– ${x.p.key}\n  ${r.skipped}`);
          }
        } catch (err) {
          // Credit or API errors: leave the page for the next run.
          tally.errors++;
          console.log(`\n✗ ${x.p.key}\n  ${err instanceof Error ? err.message : String(err)}`);
          if (err instanceof Anthropic.AuthenticationError || err instanceof Anthropic.PermissionDeniedError) throw err;
        }
      }
    }),
  );
  const cost = (usage.input * 4 + usage.output * 20) / 1e6;
  console.log(`\n[stories] written ${tally.written}, skipped ${tally.skipped}, errors ${tally.errors}; ${usage.input} in / ${usage.output} out tokens ≈ $${cost.toFixed(2)}`);
  if (tally.errors && !tally.written) process.exitCode = 1;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

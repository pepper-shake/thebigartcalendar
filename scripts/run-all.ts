import { mkdirSync, readFileSync, writeFileSync } from 'fs';
import { neon } from '@neondatabase/serverless';
import { submitToIndexNow } from './lib/indexnow';
import { sweepStale, type Listing } from './lib/stale';
import { sweepDuplicates } from './lib/dedupe';
import { eventSlug, citySlug } from '../src/lib/slug';
import { typeMeta } from '../src/lib/eventTypes';
import { PORTUGAL_ONLY_MODE, VISIBLE_COUNTRIES } from '../src/config/feature-flags';
import type { ArtEvent, EventType } from '../src/types';
import { run as fableLisbon } from './parsers/fable-lisbon';
import { run as moniqueClara } from './parsers/monique-clara';
import { run as oficinaMescla } from './parsers/oficina-mescla';
import { run as peanutBlu } from './parsers/peanut-blu';
import { run as dobarro } from './parsers/dobarro';
import { run as macs } from './parsers/macs';
import { run as lisbonDrawingClub } from './parsers/lisbon-drawing-club';
import { run as nacreCreative } from './parsers/nacre-creative';
import { run as laBiennale } from './parsers/la-biennale';
import { run as pinkDolphin } from './parsers/pink-dolphin';
import { run as dviTaures } from './parsers/dvi-taures';
import { run as collageClub } from './parsers/collage-club';
import { run as shesGotYou } from './parsers/shes-got-you';
import { run as collageWorkingClub } from './parsers/collage-working-club';
import { run as discoWheel } from './parsers/disco-wheel';
import { run as niamhLisbon } from './parsers/niamh-lisbon';
import { run as atelierCitrina } from './parsers/atelier-citrina';
import { run as ajudaLab } from './parsers/ajuda-lab';
import { run as artlier } from './parsers/artlier';
import { run as galeria1758 } from './parsers/galeria-1758';
import { run as rosaPomar } from './parsers/rosa-pomar';
import { run as pluralStudio } from './parsers/plural-studio';
import { run as mistoLab } from './parsers/misto-lab';
import { run as absent } from './parsers/absent';
import { run as oparPerfumes } from './parsers/opar-perfumes';
import { run as saltedBooks } from './parsers/salted-books';
import { run as amazonas } from './parsers/amazonas';

// Load .env.local for local development. In CI, env vars are injected via secrets.
// We parse manually so we can overwrite empty-string vars (process.loadEnvFile skips them).
try {
  for (const line of readFileSync('.env.local', 'utf-8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    // Strip surrounding quotes (dotenv-style). Our hand-rolled parser otherwise
    // passes literal quotes through, which breaks quoted values like a
    // "postgres://…" DATABASE_URL (neon() then rejects it as an invalid URL).
    if (
      val.length >= 2 &&
      ((val[0] === '"' && val.at(-1) === '"') || (val[0] === "'" && val.at(-1) === "'"))
    ) {
      val = val.slice(1, -1);
    }
    if (key) process.env[key] = val;
  }
} catch {
  // .env.local absent — running in CI with injected env vars
}

// Parsers that return a Listing (complete, structured sources) opt in to the
// stale-row sweep below; the rest return nothing and are never swept.
const parsers: { name: string; fn: () => Promise<Listing | void> }[] = [
  { name: 'Fable', fn: fableLisbon },
  { name: 'Monique Clara', fn: moniqueClara },
  { name: 'Oficina Mescla', fn: oficinaMescla },
  { name: 'Peanut Blu', fn: peanutBlu },
  { name: 'DoBarro', fn: dobarro },
  { name: 'MACS', fn: macs },
  { name: 'Lisbon Drawing Club', fn: lisbonDrawingClub },
  { name: 'Nacre Creative', fn: nacreCreative },
  { name: 'La Biennale', fn: laBiennale },
  { name: 'Pink Dolphin', fn: pinkDolphin },
  { name: '2 Taurės', fn: dviTaures },
  { name: 'Collage Club', fn: collageClub },
  { name: 'She’s Got You', fn: shesGotYou },
  { name: 'Collage Working Club', fn: collageWorkingClub },
  { name: 'Disco Wheel', fn: discoWheel },
  { name: 'Niamh Lisbon', fn: niamhLisbon },
  { name: 'Atelier Citrina', fn: atelierCitrina },
  { name: 'Ajuda Lab', fn: ajudaLab },
  { name: 'Artlier', fn: artlier },
  { name: 'Galeria 1758', fn: galeria1758 },
  { name: 'Retrosaria Rosa Pomar', fn: rosaPomar },
  { name: 'Plural Studio', fn: pluralStudio },
  { name: 'Misto Lab', fn: mistoLab },
  { name: 'Absent', fn: absent },
  { name: 'OPAR Perfumes', fn: oparPerfumes },
  { name: 'Salted Books', fn: saltedBooks },
  { name: 'Amazonas', fn: amazonas },
];

// A source that throws is retried once after a pause: most failures are a site
// blip (Nov 2026: "fetch failed", an HTML error page instead of JSON) that's
// gone a moment later. Parsers upsert by stable id, so a re-run is harmless.
const RETRY_DELAY_MS = 20_000;

// Sources that failed last run, so a one-off failure only warns and a source
// failing two runs in a row turns the run red. CI carries this file between
// runs with actions/cache (see .github/workflows/scrape.yml).
const FAILURES_FILE = '.scrape-state/failures.json';

const isCreditError = (message: string) => /credit balance/i.test(message);

function previousFailures(): string[] {
  try {
    return JSON.parse(readFileSync(FAILURES_FILE, 'utf-8')) as string[];
  } catch {
    return []; // first run, or the cache expired
  }
}

interface NewRow {
  id: string;
  title: string;
  city: string | null;
  country: string | null;
  type: string;
}

// Public pages that became live because of rows added in this run: the new
// events, plus the hubs that list them (home, their city, their type).
function pagesFor(rows: NewRow[]): string[] {
  const visible = VISIBLE_COUNTRIES.map((c) => c.toLowerCase());
  const shown = rows.filter((r) => !PORTUGAL_ONLY_MODE || visible.includes((r.country ?? '').toLowerCase()));
  if (shown.length === 0) return [];
  const paths = new Set<string>(['/']);
  for (const r of shown) {
    paths.add(`/events/${eventSlug({ id: r.id, title: r.title, city: r.city ?? '' } as ArtEvent)}`);
    if (r.city) paths.add(`/cities/${citySlug(r.city)}`);
    paths.add(`/${typeMeta(r.type as EventType).slug}`);
  }
  return [...paths];
}

async function main() {
  console.log(`Scrape started at ${new Date().toISOString()}`);

  // Snapshot existing ids so new events can be announced to IndexNow afterwards.
  const sql = neon(process.env.DATABASE_URL!);
  const before = new Set((await sql`select id from events`).map((r) => r.id as string));

  const failures: { name: string; message: string }[] = [];
  let staleHidden = 0;
  for (const { name, fn } of parsers) {
    console.log(`\n--- ${name} ---`);
    try {
      let listed: Listing | void;
      try {
        listed = await fn();
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        if (isCreditError(message)) throw err; // retrying won't help
        console.warn(`[${name}] failed (${message}); retrying in ${RETRY_DELAY_MS / 1000}s…`);
        await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
        listed = await fn();
      }
      // Hide this source's upcoming rows it no longer lists (removed/retitled
      // events). Only after the source succeeded; see lib/stale.ts for the brakes.
      if (listed) {
        const { hidden } = await sweepStale((text, params) => sql.query(text, params), listed);
        staleHidden += hidden;
      }
    } catch (err) {
      // Log and continue — one failed site should not block the others — but
      // remember it, so the run can be marked failed at the end (see below).
      const message = err instanceof Error ? err.message : String(err);
      console.error(`[${name}] Error:`, message);
      failures.push({ name, message });
    }
  }

  // Hide older copies of events an organiser retitled (same page, date, time,
  // venue → new id). Covers every source; see lib/dedupe.ts for the guards.
  const { hidden: dupesHidden } = await sweepDuplicates((text, params) => sql.query(text, params));

  const added = (await sql`
    select id, title, city, country, type from events
    where status = 'published' and coalesce(end_date, start_date) >= current_date
  `).filter((r) => !before.has(r.id as string)) as NewRow[];
  console.log(`\n${added.length} new upcoming event(s) this run; ${staleHidden} stale row(s) hidden; ${dupesHidden} duplicate(s) hidden`);
  await submitToIndexNow(pagesFor(added));

  console.log(`\nScrape finished at ${new Date().toISOString()}`);

  // Fail loudly, but not on one-off blips: a source failing two runs in a row
  // (e.g. its page layout changed) or an Anthropic credit error turns the
  // GitHub Actions run red (and emails the repo owner), instead of a green run
  // that silently scrapes nothing. A first failure only adds a warning.
  const previous = previousFailures();
  mkdirSync('.scrape-state', { recursive: true });
  writeFileSync(FAILURES_FILE, JSON.stringify(failures.map((f) => f.name)));
  if (failures.length > 0) {
    const credit = failures.some((f) => isCreditError(f.message));
    const repeated = failures.filter((f) => previous.includes(f.name));
    console.error(`\n✗ ${failures.length} of ${parsers.length} source(s) failed: ${failures.map((f) => f.name).join(', ')}`);
    if (credit) {
      console.error('  → Anthropic API credit is used up: top up at console.anthropic.com → Plans & Billing.');
      // GitHub Actions annotation, shown on the run summary page.
      if (process.env.GITHUB_ACTIONS) console.log('::error title=Anthropic API credit used up::Top up at console.anthropic.com → Plans & Billing');
    }
    for (const f of failures) {
      const again = previous.includes(f.name);
      if (again) console.error(`  → ${f.name} also failed last run: needs a fix.`);
      if (process.env.GITHUB_ACTIONS) {
        const title = again ? `${f.name} failed twice in a row` : `${f.name} failed (first time; red if it fails again next run)`;
        console.log(`::${again ? 'error' : 'warning'} title=${title}::${f.message.slice(0, 300)}`);
      }
    }
    if (credit || repeated.length > 0) process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});

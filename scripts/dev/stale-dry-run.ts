import { Pool } from 'pg';
import { sweepStale, type Listing } from '../lib/stale';
import { run as fableLisbon } from '../parsers/fable-lisbon';
import { run as shesGotYou } from '../parsers/shes-got-you';
import { run as collageWorkingClub } from '../parsers/collage-working-club';
import { run as discoWheel } from '../parsers/disco-wheel';
import { run as ajudaLab } from '../parsers/ajuda-lab';
import { run as galeria1758 } from '../parsers/galeria-1758';
import { run as amazonas } from '../parsers/amazonas';
import { run as moniqueClara } from '../parsers/monique-clara';

// Dry run of the stale-row sweep (lib/stale.ts): fetches every opted-in source
// live, WITHOUT writing (SCRAPE_DRY_RUN skips the upsert), and lists which rows
// of the LOCAL database the sweep would hide. Never touches prod.
//
//   npm run db:local   # + drizzle-kit push + copy-prod-to-local, see AGENTS.md
//   npx tsx scripts/dev/stale-dry-run.ts

process.env.SCRAPE_DRY_RUN = '1';
const LOCAL = process.env.LOCAL_DATABASE_URL ?? 'postgresql://postgres@localhost:5432/postgres';

const sources: [string, () => Promise<Listing>][] = [
  ['Fable', fableLisbon],
  ['She’s Got You', shesGotYou],
  ['Collage Working Club', collageWorkingClub],
  ['Disco Wheel', discoWheel],
  ['Ajuda Lab', ajudaLab],
  ['Galeria 1758', galeria1758],
  ['Amazonas', amazonas],
  ['Monique Clara', moniqueClara],
];

async function main() {
  if (!/@(localhost|127\.0\.0\.1)[:/]/.test(LOCAL)) throw new Error('Refusing: target is not localhost');
  const pool = new Pool({ connectionString: LOCAL, max: 1 });
  let total = 0;
  try {
    for (const [name, run] of sources) {
      console.log(`\n--- ${name} ---`);
      try {
        const res = await sweepStale(async (text, params) => (await pool.query(text, params)).rows, await run(), {
          dryRun: true,
        });
        if (!res.skipped) total += res.stale.length;
      } catch (err) {
        console.error(`[${name}] Error:`, err instanceof Error ? err.message : err);
      }
    }
  } finally {
    await pool.end();
  }
  console.log(`\nDry run: ${total} row(s) would be hidden (excluding braked sources).`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});

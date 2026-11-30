// Lists the rows the duplicate sweep (scripts/lib/dedupe.ts) would hide, without
// writing. Reads whatever DATABASE_URL points at (prod via .env.local is fine —
// it only runs a SELECT). Usage: npx tsx scripts/dev/dupes-dry-run.ts
import { neon } from '@neondatabase/serverless';
import { sweepDuplicates } from '../lib/dedupe';

async function main() {
  const sql = neon(process.env.DATABASE_URL!);
  await sweepDuplicates((text, params) => sql.query(text, params), { dryRun: true });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

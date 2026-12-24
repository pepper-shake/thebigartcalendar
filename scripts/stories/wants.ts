// Decides which pages get a (new) story: docs/product/event-stories.md.

/** Sources whose events Claude reads (extractEventsFromHtml). It words the
 *  description afresh on every scrape, so a changed source hash there doesn't
 *  mean the organiser changed anything. wants.test.ts keeps this in step with
 *  the parsers. */
export const CLAUDE_READ_SOURCES = new Set([
  'Collage Club LDN',
  'Dvi Taurės Meno studija',
  'La Biennale di Venezia',
  'Lisbon Drawing Club',
  'MACS',
  'Misto Lab',
  'Nacre Creative Budapest',
  'Pink Dolphin Lisbon',
  'Salted Books',
]);

export type StoryRow = {
  key: string;
  status: string;
  model: string | null; // Claude model id, 'manual', or 'none' (too thin, never sent to Claude)
  source_hash: string | null;
  prompt_version: string | null;
};

export type WantsOptions = {
  /** Claude-read source: write once, don't follow the hash. */
  claudeRead: boolean;
  promptVersion: string;
  /** --redo: rewrite drafts written with an older prompt. */
  redo?: boolean;
  /** --only: the page was asked for by hand. */
  force?: boolean;
};

/** Should this page get a (new) story this run? */
export function wants(row: StoryRow | undefined, sourceHash: string, o: WantsOptions): boolean {
  if (!row) return true;
  if (row.model === 'manual' || row.status === 'approved' || row.status === 'hidden') return false;
  if (o.force) return true;
  if (o.redo && row.status === 'draft' && row.prompt_version !== o.promptVersion) return true;
  if (row.source_hash === sourceHash) return false;
  // The text changed. Where Claude reads the source, one attempt is enough;
  // pages that were too thin to send ('none') still get their first.
  return !o.claudeRead || row.model === 'none';
}

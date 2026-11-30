import { makeId, upsertEvents } from '../lib/upsert';
import { listing, type Listing } from '../lib/stale';
import { topicTags } from '../lib/tags';
import type { NewEvent } from '../../src/db/schema';

const CALENDAR = 'https://luma.com/absent';

// Absent is a phone-free café and creative space in Príncipe Real, Lisbon. Its
// events live on a Luma calendar, whose page embeds every upcoming event as JSON
// (__NEXT_DATA__ → initialData.data.upcoming.entries) with exact times, cover
// image and ticket price — so events are built deterministically, no LLM. Each
// kept event's own Luma page is fetched for its full description.
//
// Scope (2026-11-30): art and craft sessions only. Absent also hosts board-game
// nights, pub quizzes and kids' mornings — those are not art and are skipped.
// Titles are matched against an allow-list, then a deny-list.
const INCLUDE =
  /\bart\b|workshop|creative|paint|draw|sketch|collage|craft|letterpress|print|ceramic|pottery|zine|embroider|knit|crochet|calligraph|watercolou?r/i;
const EXCLUDE = /board game|quiz|\bkids?\b|family/i;

interface LumaEntry {
  event: {
    api_id: string;
    name: string;
    start_at: string;
    end_at: string | null;
    timezone: string;
    url: string;
    cover_url: string | null;
    location_type: string;
    geo_address_info?: { short_address?: string } | null;
  };
  ticket_info?: { is_free: boolean; price?: { cents: number } | null } | null;
}

interface DocNode {
  type: string;
  text?: string;
  content?: DocNode[];
}

/** Wall-clock date + time of an ISO instant in the event's own time zone. */
function local(iso: string, timeZone: string): { date: string; time: string } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date(iso))
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

function nextData(html: string): unknown {
  const m = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!m) throw new Error('No __NEXT_DATA__ on Luma page');
  return JSON.parse(m[1]);
}

/** Luma's rich-text description (ProseMirror doc) → plain paragraphs. */
function docText(node: DocNode | undefined): string {
  if (!node) return '';
  const inline = (n: DocNode): string =>
    n.type === 'hard_break' ? '\n' : (n.text ?? (n.content ?? []).map(inline).join(''));
  return (node.content ?? [])
    .map((block) =>
      block.type.endsWith('list')
        ? (block.content ?? []).map((li) => `• ${inline(li)}`).join('\n')
        : inline(block),
    )
    .map((s) => s.replace(/​/g, '').trim())
    .filter(Boolean)
    .join('\n\n');
}

// Some free-to-register Luma events are paid at the door: Creative Connection's
// ticket is free but its description says "Price: 10€ per person".
function statedPrice(desc: string | null): string | null {
  const m = desc?.match(/price:\s*(?:€\s*(\d+)|(\d+)\s*€)/i);
  return m ? `€${m[1] ?? m[2]}` : null;
}

async function description(slug: string): Promise<string | null> {
  const res = await fetch(`https://luma.com/${slug}`);
  if (!res.ok) return null;
  const data = nextData(await res.text());
  // The description sits somewhere inside the page data; find it by key.
  const find = (o: unknown): DocNode | undefined => {
    if (!o || typeof o !== 'object') return undefined;
    const rec = o as Record<string, unknown>;
    if (rec.description_mirror) return rec.description_mirror as DocNode;
    for (const v of Object.values(rec)) {
      const hit = find(v);
      if (hit) return hit;
    }
    return undefined;
  };
  return docText(find(data)) || null;
}

export async function collect(): Promise<NewEvent[]> {
  const res = await fetch(CALENDAR);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = nextData(await res.text()) as {
    props: { pageProps: { initialData: { data: { upcoming?: { entries: LumaEntry[] } } } } };
  };
  const entries = data.props.pageProps.initialData.data.upcoming?.entries ?? [];

  const today = new Date().toISOString().split('T')[0];
  const events: NewEvent[] = [];
  for (const { event: ev, ticket_info } of entries) {
    if (!INCLUDE.test(ev.name) || EXCLUDE.test(ev.name)) continue;
    if (ev.location_type !== 'offline') continue;
    const start = local(ev.start_at, ev.timezone);
    if (start.date < today) continue;
    const end = ev.end_at ? local(ev.end_at, ev.timezone) : null;

    await new Promise((r) => setTimeout(r, 300));
    const sourceUrl = `https://luma.com/${ev.url}`;
    const cents = ticket_info?.price?.cents;
    const desc = await description(ev.url);

    events.push({
      id: makeId(CALENDAR, ev.name, `${start.date} ${start.time}`),
      title: ev.name,
      type: 'workshop',
      startDate: start.date,
      endDate: end && end.date !== start.date ? end.date : null,
      startTime: start.time,
      endTime: end?.time ?? null,
      venue: 'Absent',
      city: 'Lisbon',
      country: 'Portugal',
      address: 'Rua da Glória 78, 1250-217 Lisboa',
      organiserName: 'Absent',
      organiserUrl: 'https://www.absent.tech/',
      description: desc,
      imageUrl: ev.cover_url,
      ticketsUrl: sourceUrl,
      price: cents ? `€${Math.round(cents / 100)}` : (statedPrice(desc) ?? (ticket_info?.is_free ? 'Free' : null)),
      // Title + opening only: the long descriptions mention side details
      // ("your inner child", flowers on the table) that would mis-tag.
      tags: topicTags(ev.name, desc?.slice(0, 250)),
      sourceUrl,
      sourceName: 'Absent',
      externalId: ev.api_id,
      scrapedAt: new Date(),
    });
  }
  return events;
}

export async function run(): Promise<Listing> {
  const events = await collect();
  console.log(`[Absent] ${events.length} upcoming art/craft event(s) found`);
  await upsertEvents(events);
  return listing('Absent', events);
}

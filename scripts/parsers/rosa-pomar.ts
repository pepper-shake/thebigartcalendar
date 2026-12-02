import { makeId, upsertEvents } from '../lib/upsert';
import { listing, type Listing } from '../lib/stale';
import { topicTags } from '../lib/tags';
import type { NewEvent } from '../../src/db/schema';

const BASE = 'https://retrosaria.rosapomar.com';
const ADDRESS = 'Rua Maria Andrade 50A, 1170-217 Lisboa';

// Retrosaria Rosa Pomar is a Lisbon yarn and haberdashery shop that runs
// textile-craft workshops (knitting, crochet, embroidery, weaving, basketry,
// block printing…) at the shop with guest teachers. The Shopify collection
// /collections/workshops/products.json lists every workshop; each session is a
// variant named by its date and time. The root site serves English, but some
// products are still only in Portuguese, so both formats are read:
//   "Saturday 6 February 2027 (2.30pm - 6.30pm)", "9 January 2027 (10am - 2pm)",
//   "Sábado, 9 de Janeiro de 2027 (10h - 14h)", "13 de Fevereiro de 2027 (10h - 13h30)",
//   "Quartas-feiras 13 e 27 de Janeiro de 2027 (10h - 16h)" (one course, two days:
//   each day becomes its own event, so the calendar doesn't show it in between),
//   "10 de Abril de 2027 / Tenho máquina de costura" (no time; a second variant
//   on the same date differs only by whether you bring a sewing machine).
// Deterministic, no LLM. Sold-out sessions are skipped ("sold out counts as gone").

interface ShopifyProduct {
  title: string;
  handle: string;
  body_html: string;
  images: { src: string }[];
  variants: { title: string; price: string; available: boolean }[];
}

const MONTHS: Record<string, number> = {
  january: 1, february: 2, march: 3, april: 4, may: 5, june: 6,
  july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
  janeiro: 1, fevereiro: 2, 'março': 3, marco: 3, abril: 4, maio: 5, junho: 6,
  julho: 7, agosto: 8, setembro: 9, outubro: 10, novembro: 11, dezembro: 12,
};

const pad = (n: number) => String(n).padStart(2, '0');

// Day(s) ("13", "13 e 27", "6, 13 e 20"), optional "de", month, optional "de" + year.
const DATE = /(\d{1,2}(?:\s*(?:,|\be\b|&)\s*\d{1,2})*)\s+(?:de\s+)?([a-zç]+)(?:\s+(?:de\s+)?(\d{4}))?/i;
// "10h - 13h30", "14h30-18h30", "10am - 1.30pm", "3pm - 6:30pm".
const TIME_PART = String.raw`(\d{1,2})(?:[h.:](\d{2})|h)?\s*(am|pm)?`;
const TIMES = new RegExp(String.raw`\(\s*${TIME_PART}\s*-\s*${TIME_PART}\s*\)`, 'i');

function clock(h: string, m: string | undefined, ampm: string | undefined): string {
  let hour = Number(h);
  if (ampm) hour = (hour % 12) + (ampm.toLowerCase() === 'pm' ? 12 : 0);
  return `${pad(hour)}:${m ?? '00'}`;
}

interface Session {
  /** First day; keys the event id (unchanged from when a course was one ranged event). */
  date: string;
  /** Every day the course meets (just `date` for a one-day workshop) — one event each. */
  days: string[];
  start: string | null;
  end: string | null;
}

export function parseSession(label: string, today: string): Session | null {
  const d = label.match(DATE);
  const month = d && MONTHS[d[2].toLowerCase()];
  if (!d || !month) return null;
  const nums = d[1].match(/\d{1,2}/g)!.map(Number);
  // No year (older products): take the occurrence that isn't long past.
  let year = d[3] ? Number(d[3]) : Number(today.slice(0, 4));
  if (!d[3] && `${year}-${pad(month)}-${pad(nums[0])}` < today) year += 1;
  const days = [...new Set(nums.map((n) => `${year}-${pad(month)}-${pad(n)}`))].sort();
  const t = label.match(TIMES);
  return {
    date: days[0],
    days,
    start: t ? clock(t[1], t[2], t[3]) : null,
    end: t ? clock(t[4], t[5], t[6]) : null,
  };
}

const MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2027-01-13" → "13 Jan". */
const dayMonth = (iso: string) => `${Number(iso.slice(8))} ${MONTH_EN[Number(iso.slice(5, 7)) - 1]}`;

/** "Basketry: Palm weaving with Atelier Balancê - 9 JAN" → without the date suffix. */
export function cleanTitle(title: string): string {
  return title.replace(/\s*[-—–]\s*\d{1,2}\s*(?:\+\s*\d{1,2}\s*)?[A-Z]{3}\b.*$/, '').trim();
}

/** Description text up to the refund/cancellation small print. */
function describe(html: string): string {
  const text = html
    .replace(/<\/(p|div|li|h\d)>|<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
  return text.split(/\n(?:Withdrawals|Desist[eê]ncias|Please note|Nota)/i)[0].trim();
}

export async function collect(): Promise<NewEvent[]> {
  const res = await fetch(`${BASE}/collections/workshops/products.json?limit=250`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { products } = (await res.json()) as { products: ShopifyProduct[] };

  const today = new Date().toISOString().split('T')[0];
  const events: NewEvent[] = [];
  for (const p of products) {
    const title = cleanTitle(p.title);
    const url = `${BASE}/products/${p.handle}`;
    const description = describe(p.body_html);

    // Group open variants by date: sewing-machine options share one session.
    const byDate = new Map<string, { session: Session; prices: number[] }>();
    for (const v of p.variants) {
      if (!v.available) continue;
      const session = parseSession(v.title, today);
      if (!session) {
        if (!/appointment|marca[cç][aã]o/i.test(v.title)) console.warn(`[Rosa Pomar] unparsed session "${v.title}" (${p.title})`);
        continue;
      }
      if (session.date < today) continue;
      const entry = byDate.get(session.date) ?? { session, prices: [] };
      entry.prices.push(Number(v.price));
      byDate.set(session.date, entry);
    }

    for (const { session, prices } of byDate.values()) {
      const low = Math.min(...prices);
      const high = Math.max(...prices);
      const fmt = (n: number) => `€${Number.isInteger(n) ? n : n.toFixed(2)}`;
      const n = session.days.length;
      const course = n > 1 ? `Course of ${n} sessions: ${session.days.map(dayMonth).join(', ')} (booked together).` : null;
      session.days.forEach((day, i) => events.push({
        id: makeId(url, title, day),
        title,
        type: 'workshop',
        startDate: day,
        endDate: null,
        startTime: session.start,
        endTime: session.end,
        venue: 'Retrosaria Rosa Pomar',
        city: 'Lisbon',
        country: 'Portugal',
        address: ADDRESS,
        organiserName: 'Retrosaria Rosa Pomar',
        organiserUrl: BASE,
        description: course ? `Session ${i + 1} of ${n}. ${course}${description ? `\n\n${description}` : ''}` : description,
        imageUrl: p.images[0]?.src ?? null,
        ticketsUrl: url,
        price: low === high ? fmt(low) : `From ${fmt(low)}`,
        // Title first: the long descriptions mention side details (Christmas,
        // markets, tiles) that mis-tag. Fall back to the opening if it's bare.
        tags: topicTags(title).length ? topicTags(title) : topicTags(title, description.slice(0, 300)),
        sourceUrl: url,
        sourceName: 'Retrosaria Rosa Pomar',
        externalId: `${p.handle}:${day}`,
        scrapedAt: new Date(),
      }));
    }
  }
  return events;
}

export async function run(): Promise<Listing> {
  const events = await collect();
  console.log(`[Rosa Pomar] ${events.length} upcoming workshop session(s) found`);
  await upsertEvents(events);
  return listing('Retrosaria Rosa Pomar', events);
}

import { makeId, upsertEvents } from '../lib/upsert';
import { listing, type Listing } from '../lib/stale';
import { stripHtml } from '../lib/extract';
import { topicTags } from '../lib/tags';
import type { NewEvent } from '../../src/db/schema';

const BASE = 'https://ateliercitrina.pt';

// Atelier Citrina is an artist-run printmaking studio in the Serra de Sintra
// (Eugaria, Colares). Its courses & workshops page is a Squarespace events
// collection, and Squarespace serves any collection as JSON with `?format=json`:
// `upcoming` holds every future event with exact start/end instants, image and
// excerpt — so events are built deterministically, no LLM. Multi-week courses
// (a weekly print club, "two Saturday mornings") come through as one instant
// pair spanning first to last session; when the span is a whole number of weeks
// each weekly session becomes its own event, so the calendar doesn't show the
// course on the days in between.
//
// The events' own `location` is Squarespace's placeholder (New York), so the
// studio address is fixed here.

interface SquarespaceEvent {
  id: string;
  title: string;
  startDate: number; // epoch ms
  endDate: number;
  fullUrl: string;
  assetUrl?: string;
  excerpt?: string;
}

/** Wall-clock date + time of an instant in Lisbon. */
function local(ms: number): { date: string; time: string } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/Lisbon',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date(ms))
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

const MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2026-12-05" → "5 Dec". */
const dayMonth = (iso: string) => `${Number(iso.slice(8))} ${MONTH_EN[Number(iso.slice(5, 7)) - 1]}`;
const addDays = (iso: string, n: number) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

/** First..last day → the weekly session days, or null when the span isn't whole weeks. */
export function weeklyDays(first: string, last: string): string[] | null {
  const span = Math.round((Date.parse(last) - Date.parse(first)) / 86_400_000);
  if (span < 7 || span % 7) return null;
  return Array.from({ length: span / 7 + 1 }, (_, i) => addDays(first, i * 7));
}

export async function collect(): Promise<NewEvent[]> {
  const res = await fetch(`${BASE}/courses-workshops?format=json`, {
    headers: {
      'user-agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { upcoming = [] } = (await res.json()) as { upcoming?: SquarespaceEvent[] };

  const today = new Date().toISOString().split('T')[0];
  const events: NewEvent[] = [];
  for (const ev of upcoming) {
    const start = local(ev.startDate);
    const end = local(ev.endDate);
    if (end.date < today) continue;

    const title = ev.title.trim();
    const description = stripHtml(ev.excerpt ?? '') || null;
    const sourceUrl = `${BASE}${ev.fullUrl}`;

    const weeks = weeklyDays(start.date, end.date);
    const n = weeks?.length ?? 1;
    const course = weeks ? `Course of ${n} sessions: ${weeks.map(dayMonth).join(', ')} (booked together).` : null;
    // The first day keeps the id it had as one ranged event.
    (weeks ?? [start.date]).forEach((day, i) => {
      if (weeks && day < today) return;
      events.push({
        id: makeId(sourceUrl, title, day),
        title,
        type: 'workshop',
        startDate: day,
        endDate: weeks || end.date === start.date ? null : end.date,
        startTime: start.time,
        endTime: end.time,
        venue: 'Atelier Citrina',
        city: 'Sintra',
        country: 'Portugal',
        address: 'Serra de Sintra, Eugaria, 2705-200 Colares',
        organiserName: 'Atelier Citrina',
        organiserUrl: BASE,
        description: course ? `Session ${i + 1} of ${n}. ${course}${description ? `\n\n${description}` : ''}` : description,
        imageUrl: ev.assetUrl ?? null,
        ticketsUrl: sourceUrl,
        price: null,
        tags: [...new Set(['printmaking', ...topicTags(title, description)])].slice(0, 4),
        sourceUrl,
        sourceName: 'Atelier Citrina',
        externalId: i ? `${ev.id}:${day}` : ev.id,
        scrapedAt: new Date(),
      });
    });
  }
  return events;
}

export async function run(): Promise<Listing> {
  const events = await collect();
  console.log(`[Atelier Citrina] ${events.length} upcoming course(s)/workshop(s) found`);
  await upsertEvents(events);
  return listing('Atelier Citrina', events);
}

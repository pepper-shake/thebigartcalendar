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
// (a weekly print club) come through as one event spanning first to last session.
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

    events.push({
      id: makeId(sourceUrl, title, start.date),
      title,
      type: 'workshop',
      startDate: start.date,
      endDate: end.date !== start.date ? end.date : null,
      startTime: start.time,
      endTime: end.time,
      venue: 'Atelier Citrina',
      city: 'Sintra',
      country: 'Portugal',
      address: 'Serra de Sintra, Eugaria, 2705-200 Colares',
      organiserName: 'Atelier Citrina',
      organiserUrl: BASE,
      description,
      imageUrl: ev.assetUrl ?? null,
      ticketsUrl: sourceUrl,
      price: null,
      tags: [...new Set(['printmaking', ...topicTags(title, description)])].slice(0, 4),
      sourceUrl,
      sourceName: 'Atelier Citrina',
      externalId: ev.id,
      scrapedAt: new Date(),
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

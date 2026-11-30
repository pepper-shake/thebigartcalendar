import { makeId, upsertEvents } from '../lib/upsert';
import { listing, type Listing } from '../lib/stale';
import { topicTags } from '../lib/tags';
import type { NewEvent } from '../../src/db/schema';

const BOOKING_PAGE = 'https://oparperfumes.com/pages/book-perfume-session';
const CALENDLY = 'https://calendly.com/oparperfumes/custom-perfume-experience';
const LOOKUP =
  'https://calendly.com/api/booking/event_types/lookup?event_type_slug=custom-perfume-experience&profile_slug=oparperfumes';
const TZ = 'Europe/Lisbon';
const TITLE = 'Custom Perfume Session at OPAR';
const IMAGE = 'https://oparperfumes.com/cdn/shop/files/session-5_ea95e27e-8f28-4531-b8c3-a0f62cfce05b_1200x.jpg';

// OPAR is a perfume lab in Lisbon. Its custom-perfume sessions are one-to-one
// bookings (1–3 people) on Calendly, not group events — so, operator's call
// (2026-11-30), we list **one event per open day**, with that day's open start
// times in the description, linking to the booking page. Calendly's public
// booking API gives the open slots as JSON, so no LLM.
//
// Booking is open-ended ("unlimited" period), so we only list the next
// WINDOW_DAYS. A day that fills up drops out of the listing and the stale sweep
// hides it (run() returns a Listing).
const WINDOW_DAYS = 42;

interface CalendlyDay {
  date: string;
  status: string;
  spots: { status: string; start_time: string }[];
}

/** Wall-clock HH:MM of an ISO instant in Lisbon. */
function lisbonTime(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(
    new Date(iso),
  );
}

function addMinutes(hhmm: string, minutes: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const t = h * 60 + m + minutes;
  return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().split('T')[0];
}

/** Calendly's HTML description → plain paragraphs (English half only; the rest repeats it in Portuguese). */
function plainText(html: string): string {
  return html
    .split(/<p>_{5,}<\/p>/)[0]
    .replace(/<\/p>\s*<p>/g, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .trim();
}

export async function collect(): Promise<NewEvent[]> {
  const res = await fetch(LOOKUP);
  if (!res.ok) throw new Error(`Calendly lookup HTTP ${res.status}`);
  const type = (await res.json()) as { uuid: string; duration: number; description: string | null };

  const today = new Date().toISOString().split('T')[0];
  const last = addDays(today, WINDOW_DAYS);
  const days: CalendlyDay[] = [];
  // The range endpoint answers a month at a time; ask month by month.
  for (let start = today; start <= last; ) {
    const monthEnd = addDays(`${start.slice(0, 7)}-01`, 31).slice(0, 7) + '-01';
    const end = addDays(monthEnd, -1) < last ? addDays(monthEnd, -1) : last;
    const url = `https://calendly.com/api/booking/event_types/${type.uuid}/calendar/range?timezone=${TZ}&diagnostics=false&range_start=${start}&range_end=${end}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(`Calendly range HTTP ${r.status}`);
    days.push(...((await r.json()) as { days: CalendlyDay[] }).days);
    start = monthEnd;
    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  const about = type.description ? plainText(type.description) : '';
  const events: NewEvent[] = [];
  for (const day of days) {
    const times = day.spots.filter((s) => s.status === 'available').map((s) => lisbonTime(s.start_time));
    if (day.status !== 'available' || !times.length || day.date < today) continue;

    events.push({
      id: makeId(BOOKING_PAGE, TITLE, day.date),
      title: TITLE,
      type: 'workshop',
      startDate: day.date,
      endDate: null,
      startTime: times[0],
      endTime: addMinutes(times[times.length - 1], type.duration),
      venue: 'OPAR Perfumes',
      city: 'Lisbon',
      country: 'Portugal',
      address: 'Rua da Alegria 41D, 1250-182 Lisboa',
      organiserName: 'OPAR Perfumes',
      organiserUrl: 'https://oparperfumes.com/',
      description: `${about}\n\nOpen start times this day: ${times.join(', ')} (${type.duration} min, 1–3 people; book a time on OPAR's site). For groups of more than 3, e-mail hello@oparperfumes.com.`,
      imageUrl: IMAGE,
      ticketsUrl: CALENDLY,
      price: '€169',
      tags: topicTags(TITLE, about),
      sourceUrl: BOOKING_PAGE,
      sourceName: 'OPAR Perfumes',
      externalId: `calendly:${day.date}`,
      scrapedAt: new Date(),
    });
  }
  return events;
}

export async function run(): Promise<Listing> {
  const events = await collect();
  console.log(`[OPAR Perfumes] ${events.length} open session day(s) found`);
  await upsertEvents(events);
  return listing('OPAR Perfumes', events);
}

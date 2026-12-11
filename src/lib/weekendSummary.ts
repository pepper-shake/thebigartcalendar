import type { ArtEvent } from '@/types';
import { getCurrentEvents, todayISO } from '@/lib/events';
import { citySlug } from '@/lib/slug';
import { weekendCities, weekendFor, type WeekendCity } from '@/lib/weekend';

// Server-side summary of this weekend for the links into the "This weekend"
// pages: the announcement bar, the calendar page shortcut and the homepage
// band (docs/product/this-weekend.md).

/** Cards per city in the homepage band (one row of four). */
const CARDS = 4;
/** At most this many cards from one venue, so one busy venue doesn't fill the row. */
const PER_VENUE = 2;

export interface WeekendSummary {
  /** "Sat 12 – Sun 13 Dec" */
  label: string;
  /** Cities with something on, busiest first. */
  cities: WeekendCity[];
  /** The busiest city, or null on a quiet weekend everywhere. */
  top: WeekendCity | null;
  /** Up to four cards per city slug for the homepage band, in day and time order. */
  cards: Record<string, ArtEvent[]>;
}

/** Up to four of a city's weekend events for the homepage cards. Events that
 *  happen on the weekend (one-offs, then openings) come before shows that are
 *  just running; ones with an image first; distinct titles; at most two per
 *  venue. Shown in day and time order. */
function pickCards(cityEvents: ArtEvent[], today: string): ArtEvent[] {
  const weekend = weekendFor(cityEvents, today);
  const ranked = weekend.groups.flatMap((g) => g.events);
  const withImage = (e: ArtEvent) => Boolean(e.image || e.imageCandidates?.length);
  const ordered = [...ranked.filter(withImage), ...ranked.filter((e) => !withImage(e))];

  const titles = new Set<string>();
  const venues = new Map<string, number>();
  const chosen: ArtEvent[] = [];
  for (const e of ordered) {
    if (chosen.length === CARDS) break;
    const venue = (e.venue ?? '').toLowerCase();
    if (titles.has(e.title) || (venue && (venues.get(venue) ?? 0) >= PER_VENUE)) continue;
    titles.add(e.title);
    if (venue) venues.set(venue, (venues.get(venue) ?? 0) + 1);
    chosen.push(e);
  }
  // Fill up past the venue cap if a small city has nothing else.
  for (const e of ordered) {
    if (chosen.length === CARDS) break;
    if (!chosen.includes(e) && !titles.has(e.title)) {
      titles.add(e.title);
      chosen.push(e);
    }
  }

  const day = (e: ArtEvent) => (e.date < weekend.sat ? weekend.sat : e.date);
  return chosen.sort((a, b) => day(a).localeCompare(day(b)) || (a.startTime ?? '99').localeCompare(b.startTime ?? '99'));
}

export async function getWeekendSummary(): Promise<WeekendSummary> {
  const today = todayISO();
  const events = await getCurrentEvents();
  const all = weekendFor(events, today);
  const cities = weekendCities(events, today, citySlug);

  const cards: Record<string, ArtEvent[]> = {};
  for (const c of cities) {
    cards[c.slug] = pickCards(
      events.filter((e) => e.city && citySlug(e.city) === c.slug),
      today,
    );
  }

  return { label: all.label, cities, top: cities[0] ?? null, cards };
}

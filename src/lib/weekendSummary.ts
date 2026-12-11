import type { ArtEvent } from '@/types';
import { getCurrentEvents, todayISO } from '@/lib/events';
import { citySlug } from '@/lib/slug';
import { weekendCities, weekendFor, type WeekendCity } from '@/lib/weekend';

// Server-side summary of this weekend for the links into the "This weekend"
// pages: the announcement bar, the calendar page shortcut and the homepage
// band (docs/product/this-weekend.md).

export interface WeekendSummary {
  /** "Sat 12 – Sun 13 Dec" */
  label: string;
  /** Cities with something on, busiest first. */
  cities: WeekendCity[];
  /** The busiest city, or null on a quiet weekend everywhere. */
  top: WeekendCity | null;
  /** Up to three of the top city's weekend events, one from each group in
   *  turn (a Saturday workshop, an opening, a last chance…), distinct titles. */
  picks: ArtEvent[];
}

export async function getWeekendSummary(): Promise<WeekendSummary> {
  const today = todayISO();
  const events = await getCurrentEvents();
  const all = weekendFor(events, today);
  const cities = weekendCities(events, today, citySlug);
  const top = cities[0] ?? null;

  const picks: ArtEvent[] = [];
  if (top) {
    const local = weekendFor(
      events.filter((e) => e.city && citySlug(e.city) === top.slug),
      today,
    );
    const queues = local.groups.map((g) => [...g.events]);
    const seen = new Set<string>();
    while (picks.length < 3 && queues.some((q) => q.length)) {
      for (const q of queues) {
        const e = q.shift();
        if (!e || seen.has(e.title)) continue;
        seen.add(e.title);
        picks.push(e);
        if (picks.length === 3) break;
      }
    }
    // Shown in day and time order; a show that opened earlier counts as Saturday.
    const day = (e: ArtEvent) => (e.date < all.sat ? all.sat : e.date);
    picks.sort((a, b) => day(a).localeCompare(day(b)) || (a.startTime ?? '99').localeCompare(b.startTime ?? '99'));
  }

  return { label: all.label, cities, top, picks };
}

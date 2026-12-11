import type { ArtEvent } from '@/types';
import { MONTH_ABBR } from '@/lib/format';
import { weekendDays } from '@/lib/heroBadges';

/** The header and footer's "This weekend" link: Lisbon, the city with the
 *  most events while the site is Portugal-only. The page lets you switch city. */
export const WEEKEND_HREF = '/cities/lisbon/this-weekend';

// "This weekend" city pages (docs/product/this-weekend.md): which of a city's
// current events are on this Saturday–Sunday, and how they're grouped.

export type WeekendGroupKey = 'sat' | 'sun' | 'opening' | 'closing' | 'ongoing';

export interface WeekendGroup {
  key: WeekendGroupKey;
  title: string;
  events: ArtEvent[];
}

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** "Saturday 12 Dec" */
function dayTitle(iso: string): string {
  const t = new Date(`${iso}T00:00:00Z`);
  return `${DAY_NAMES[t.getUTCDay()]} ${t.getUTCDate()} ${MONTH_ABBR[t.getUTCMonth()]}`;
}

/** Which group an event on this weekend falls in:
 *  - sat / sun: starts and ends within the weekend (workshops, performances,
 *    one-day fairs), under the day it starts
 *  - opening: starts this weekend and runs on after it
 *  - closing: started before and ends this weekend
 *  - ongoing: started before and runs on after it */
function groupOf(e: ArtEvent, sat: string, sun: string): WeekendGroupKey {
  const end = e.endDate ?? e.date;
  const startsIn = e.date >= sat;
  const endsIn = end <= sun;
  if (startsIn && endsIn) return e.date === sat ? 'sat' : 'sun';
  if (startsIn) return 'opening';
  if (endsIn) return 'closing';
  return 'ongoing';
}

export interface Weekend {
  sat: string;
  sun: string;
  /** "Sat 13 – Sun 14 Dec", or "Sat 31 Jan – Sun 1 Feb" across months. */
  label: string;
  /** Non-empty groups, in display order. */
  groups: WeekendGroup[];
  count: number;
}

function weekendLabel(sat: string, sun: string): string {
  const [, sm, sd] = sat.split('-').map(Number);
  const [, em, ed] = sun.split('-').map(Number);
  return sm === em
    ? `Sat ${sd} – Sun ${ed} ${MONTH_ABBR[em - 1]}`
    : `Sat ${sd} ${MONTH_ABBR[sm - 1]} – Sun ${ed} ${MONTH_ABBR[em - 1]}`;
}

/** Start date, then start time ("09:30" sorts before "14:00"); untimed last. */
function byStart(a: ArtEvent, b: ArtEvent): number {
  return a.date.localeCompare(b.date) || (a.startTime ?? '99').localeCompare(b.startTime ?? '99');
}

/** The events (already filtered to current ones) that are on this weekend,
 *  grouped, each group in start order. */
export function weekendFor(events: ArtEvent[], today: string): Weekend {
  const { sat, sun } = weekendDays(today);
  const on = events.filter((e) => e.date <= sun && (e.endDate ?? e.date) >= sat).sort(byStart);
  const titles: Record<WeekendGroupKey, string> = {
    sat: dayTitle(sat),
    sun: dayTitle(sun),
    opening: 'Opening this weekend',
    closing: 'Last chance',
    ongoing: 'On all weekend',
  };
  const order: WeekendGroupKey[] = ['sat', 'sun', 'opening', 'closing', 'ongoing'];
  const groups = order
    .map((key) => ({ key, title: titles[key], events: on.filter((e) => groupOf(e, sat, sun) === key) }))
    .filter((g) => g.events.length > 0);
  return { sat, sun, label: weekendLabel(sat, sun), groups, count: on.length };
}

/** For a quiet weekend: events starting in the seven days after it. */
export function nextWeekEvents(events: ArtEvent[], sun: string, limit = 6): ArtEvent[] {
  const end = new Date(`${sun}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + 7);
  const last = end.toISOString().slice(0, 10);
  return events.filter((e) => e.date > sun && e.date <= last).slice(0, limit);
}

export interface WeekendCity {
  name: string;
  slug: string;
  /** Events on this weekend there. */
  count: number;
}

/** Cities with something on this weekend, busiest first, for the page's city
 *  switcher. The current city, if given, is always included, even on a quiet weekend. */
export function weekendCities(
  events: ArtEvent[],
  today: string,
  slugOf: (city: string) => string,
  current?: { name: string; slug: string },
): WeekendCity[] {
  const { sat, sun } = weekendDays(today);
  const map = new Map<string, WeekendCity>();
  for (const e of events) {
    if (!e.city || e.date > sun || (e.endDate ?? e.date) < sat) continue;
    const slug = slugOf(e.city);
    const c = map.get(slug);
    if (c) c.count++;
    else map.set(slug, { name: e.city, slug, count: 1 });
  }
  if (current && !map.has(current.slug)) map.set(current.slug, { ...current, count: 0 });
  return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** The events on one day (YYYY-MM-DD): ones that start that day first, by
 *  start time (untimed last), then ones that are running through it, in
 *  start-date order. */
export function eventsOnDay(events: ArtEvent[], day: string): ArtEvent[] {
  const on = events.filter((e) => e.date <= day && (e.endDate ?? e.date) >= day);
  const starting = on
    .filter((e) => e.date === day)
    .sort((a, b) => (a.startTime ?? '99').localeCompare(b.startTime ?? '99'));
  return [...starting, ...on.filter((e) => e.date !== day)];
}

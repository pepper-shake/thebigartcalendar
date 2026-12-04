import { ArtEvent, CalendarFilters } from '@/types';
import { MEDIUMS, mediumOf } from '@/lib/medium';

// Which calendar options have events. The calendar only ever offers months,
// mediums and cities that lead to at least one event (past events count for
// months, not for mediums and cities — see computeFacets), and each option reacts to the other
// filters: e.g. with city = Lisbon, only months/mediums with Lisbon events
// are offered. Dates are handled by DateStrip, which only lists event days.

const pad = (n: number) => String(n).padStart(2, '0');

/** "YYYY-MM" for a 0-indexed month. */
export const monthKey = (year: number, month: number) => `${year}-${pad(month + 1)}`;

/** Every "YYYY-MM" an event covers, start to end inclusive (multi-day exhibitions). */
function monthKeysOf(e: ArtEvent): string[] {
  const end = (e.endDate ?? e.date).slice(0, 7);
  const keys: string[] = [];
  let [y, m] = e.date.slice(0, 7).split('-').map(Number);
  for (let k = e.date.slice(0, 7); k <= end; ) {
    keys.push(k);
    m++;
    if (m > 12) { m = 1; y++; }
    k = `${y}-${pad(m)}`;
  }
  return keys;
}

const matchesMedium = (e: ArtEvent, f: CalendarFilters) => f.medium === 'all' || mediumOf(e) === f.medium;
const matchesCity = (e: ArtEvent, f: CalendarFilters) => f.city === 'all' || e.city === f.city;

export interface CalendarFacets {
  /** Sorted "YYYY-MM" keys that have events under the current medium + city filters. */
  monthKeys: string[];
  /** Medium slugs with upcoming or ongoing events in the selected city (any medium selection), in MEDIUMS order. */
  mediums: string[];
  /** Cities with upcoming or ongoing events of the selected medium (any city selection), each with its country. */
  cities: { city: string; country: string }[];
}

/** `today` (YYYY-MM-DD): mediums and cities only count events that haven't
 *  finished, since the calendar no longer offers a way to browse past years —
 *  a chip or city backed only by past events would open on an old month.
 *  Months still count past events (for `?date=` links). */
export function computeFacets(events: ArtEvent[], filters: CalendarFilters, today: string): CalendarFacets {
  const keys = new Set<string>();
  const mediums = new Set<string>();
  const cities = new Map<string, string>();
  for (const e of events) {
    const md = matchesMedium(e, filters);
    const c = matchesCity(e, filters);
    if (md && c) monthKeysOf(e).forEach((k) => keys.add(k));
    if ((e.endDate ?? e.date) < today) continue;
    const medium = mediumOf(e);
    if (c && medium) mediums.add(medium);
    if (md && e.city && !cities.has(e.city)) cities.set(e.city, e.country);
  }
  return {
    monthKeys: [...keys].sort(),
    mediums: MEDIUMS.map((m) => m.slug).filter((s) => mediums.has(s)),
    cities: [...cities].map(([city, country]) => ({ city, country })).sort((a, b) => a.city.localeCompare(b.city)),
  };
}

/** `count` consecutive "YYYY-MM" keys starting at a 0-indexed month. */
export function monthRange(year: number, month: number, count = 12): string[] {
  return Array.from({ length: count }, (_, i) => monthKey(year + Math.floor((month + i) / 12), (month + i) % 12));
}

/** The month to show for a requested year/month: itself if it has events,
 *  else the next month with events, else the latest one. */
export function resolveMonth(
  monthKeys: string[],
  year: number,
  month: number,
): { year: number; month: number } {
  if (monthKeys.length === 0) return { year, month };
  const target = monthKey(year, month);
  const hit = monthKeys.find((k) => k >= target) ?? monthKeys[monthKeys.length - 1];
  return { year: Number(hit.slice(0, 4)), month: Number(hit.slice(5)) - 1 };
}

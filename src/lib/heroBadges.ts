import type { ArtEvent } from '@/types';
import { MONTH_ABBR } from '@/lib/format';

const DAY_ABBR = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** The three lines of a homepage hero card's date badge: month strip, big
 *  number, small line ("Dec" / "6–7" / "Sat–Sun"), plus the day it links to. */
export type HeroBadge = { month: string; day: string; sub: string; date: string };

function parts(iso: string): { m: number; d: number; dow: number } {
  const t = new Date(`${iso}T00:00:00Z`);
  return { m: t.getUTCMonth(), d: t.getUTCDate(), dow: t.getUTCDay() };
}

function addDays(iso: string, n: number): string {
  const t = new Date(`${iso}T00:00:00Z`);
  t.setUTCDate(t.getUTCDate() + n);
  return t.toISOString().slice(0, 10);
}

/** This weekend's Saturday and Sunday (YYYY-MM-DD): the coming one, or the
 *  current one when today is Saturday or Sunday. */
export function weekendDays(today: string): { sat: string; sun: string } {
  const { dow } = parts(today);
  const sat = dow === 6 ? today : dow === 0 ? addDays(today, -1) : addDays(today, 6 - dow);
  return { sat, sun: addDays(sat, 1) };
}

/** This weekend: the coming Saturday–Sunday, or the current one when today is
 *  Saturday or Sunday. Links to the first day of it that isn't past. */
export function weekendBadge(today: string): HeroBadge {
  const { sat, sun } = weekendDays(today);
  return {
    month: MONTH_ABBR[parts(sat).m],
    day: `${parts(sat).d}–${parts(sun).d}`,
    sub: 'Sat–Sun',
    date: sat < today ? today : sat,
  };
}

/** The next day a workshop runs (an ongoing one counts as today), or null when
 *  none is coming up. */
export function nextWorkshopBadge(events: ArtEvent[], today: string): HeroBadge | null {
  let next: string | null = null;
  for (const e of events) {
    if (e.type !== 'workshop' || (e.endDate ?? e.date) < today) continue;
    const day = e.date < today ? today : e.date;
    if (!next || day < next) next = day;
  }
  if (!next) return null;
  const { m, d, dow } = parts(next);
  return { month: MONTH_ABBR[m], day: String(d), sub: DAY_ABBR[dow], date: next };
}

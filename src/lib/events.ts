import { cache } from 'react';
import { getAllEvents, getAllPlaces } from '@/db/queries';
import { toArtEvent } from '@/lib/transform';
import { ArtEvent, EventType } from '@/types';
import { eventSlug, citySlug } from '@/lib/slug';
import { buildPlaceMatcher, linkPlaces } from '@/lib/place-match';
import { assignCardSchemes } from '@/lib/eventColor';
import { sentenceCase } from '@/lib/sentenceCase';
import { formatDateCompact } from '@/lib/format';

// Read-side selectors for SEO routes. Everything funnels through getAllEvents()
// → toArtEvent() (the curation-safe chokepoint in ARCHITECTURE.md), so hidden
// events never leak and human overrides always win.

/** Today as YYYY-MM-DD (lexicographically comparable to ArtEvent.date). */
export function todayISO(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
}

/** True if the event hasn't finished yet (ongoing or upcoming). */
export function isCurrent(e: ArtEvent, ref: string = todayISO()): boolean {
  return (e.endDate ?? e.date) >= ref;
}

/** All published events, curation merged, titles in sentence case, linked to
 *  their places, given card colours, ordered by start date (asc). Memoized per
 *  request (layout, page and footer all read it). */
export const getPublishedEvents = cache(async (): Promise<ArtEvent[]> => {
  const [rows, places] = await Promise.all([getAllEvents(), getAllPlaces()]);
  const matcher = buildPlaceMatcher(places);
  const placeNames = places.flatMap((p) => [p.name, ...(p.aliases ?? [])]);
  return assignCardSchemes(
    rows.map((r) => {
      const e = linkPlaces(toArtEvent(r), r.sourceName, matcher);
      // Sentence case for scraped titles (docs/design/style.md); a human
      // title_override is shown exactly as typed.
      if (!r.titleOverride) {
        e.title = sentenceCase(e.title, [...placeNames, e.venue, e.organiserName ?? '', e.city, e.country]);
      }
      return e;
    }),
  );
});

/** Published events that are ongoing or upcoming — the indexable surface. */
export async function getCurrentEvents(): Promise<ArtEvent[]> {
  const ref = todayISO();
  return (await getPublishedEvents()).filter((e) => isCurrent(e, ref));
}

/** Resolve a single event by its derived slug. Searches all published events
 *  (past included) so old links keep resolving. */
export async function getEventBySlug(slug: string): Promise<ArtEvent | undefined> {
  return (await getPublishedEvents()).find((e) => eventSlug(e) === slug);
}

/** The event page's <title>: "Ceramic workshop in Lisbon · 1 Dec 2026".
 *  Many events share a name (Disco Wheel lists every slot as "Ceramic
 *  workshop"), so the city and date make each page's title unique; the start
 *  time is added only when another event has the same name on the same day.
 *  " in City" is skipped when the name already says it. */
export async function eventPageTitle(event: ArtEvent): Promise<string> {
  const city = event.city && !event.title.toLowerCase().includes(event.city.toLowerCase()) ? ` in ${event.city}` : '';
  const start = formatDateCompact(event.date);
  let when = start;
  if (event.endDate && event.endDate !== event.date) {
    const [sy] = event.date.split('-');
    const [ey] = event.endDate.split('-');
    // "1 Dec – 15 Jan 2027"; keep the start year only when the years differ.
    when = `${sy === ey ? start.replace(/ \d{4}$/, '') : start} – ${formatDateCompact(event.endDate)}`;
  } else if (event.startTime) {
    const twin = (await getPublishedEvents()).some(
      (e) => e.id !== event.id && e.title === event.title && e.date === event.date,
    );
    if (twin) when += `, ${event.startTime}`;
  }
  return `${event.title}${city} · ${when}`;
}

/** Current events of a given type, start-date ascending. */
export async function getEventsByType(type: EventType): Promise<ArtEvent[]> {
  return (await getCurrentEvents()).filter((e) => e.type === type);
}

/** Current events for a city slug, plus the city's display name. */
export async function getEventsByCitySlug(
  slug: string,
): Promise<{ city: string; events: ArtEvent[] }> {
  const events = (await getCurrentEvents()).filter(
    (e) => e.city && citySlug(e.city) === slug,
  );
  return { city: events[0]?.city ?? '', events };
}

export interface CitySummary {
  name: string;
  slug: string;
  count: number;
}

/** All cities that currently have at least one ongoing/upcoming event. */
export async function listCities(): Promise<CitySummary[]> {
  const map = new Map<string, CitySummary>();
  for (const e of await getCurrentEvents()) {
    if (!e.city) continue;
    const slug = citySlug(e.city);
    const existing = map.get(slug);
    if (existing) existing.count++;
    else map.set(slug, { name: e.city, slug, count: 1 });
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** Event types that currently have ongoing/upcoming events. Type hubs, the
 *  header menu, footer and sitemap only show these — an empty type's page
 *  404s until events of that type exist again. */
export async function listActiveTypes(): Promise<EventType[]> {
  return [...new Set((await getCurrentEvents()).map((e) => e.type))];
}

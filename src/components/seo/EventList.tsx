import { ArtEvent } from '@/types';
import EventCard from '@/components/events/EventCard';
import { MONTH_NAMES } from '@/lib/calendarUtils';
import { todayISO } from '@/lib/events';


// Server-rendered list of real <a> links to event pages (the site's list
// cards, EventCard) — the crawlable path from city/type hubs to individual
// events. Grouped under an <h2> per month
// ("December 2026"), each card title an <h3>, so the page has an outline
// instead of one flat run of headings. Events already running (started in an
// earlier month) sit under the current month.
export default function EventList({ events }: { events: ArtEvent[] }) {
  if (events.length === 0) {
    return (
      <p
        className="text-ink/60 italic"
        style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, fontSize: 18 }}
      >
        No upcoming events here right now — check back soon.
      </p>
    );
  }

  const thisMonth = todayISO().slice(0, 7);
  const months = new Map<string, ArtEvent[]>();
  for (const e of events) {
    const key = e.date.slice(0, 7) < thisMonth ? thisMonth : e.date.slice(0, 7);
    months.set(key, [...(months.get(key) ?? []), e]);
  }

  return (
    <div className="flex flex-col gap-10">
      {[...months.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([key, list]) => (
          <section key={key} aria-labelledby={`month-${key}`}>
            <h2
              id={`month-${key}`}
              className="mb-4"
              style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, fontSize: 32, lineHeight: '40px' }}
            >
              {MONTH_NAMES[Number(key.slice(5, 7)) - 1]} {key.slice(0, 4)}
            </h2>
            <EventGrid events={list} />
          </section>
        ))}
    </div>
  );
}

function EventGrid({ events }: { events: ArtEvent[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {events.map((e) => (
        <li key={e.id}>
          <EventCard event={e} />
        </li>
      ))}
    </ul>
  );
}

import Link from 'next/link';
import TrackedLink from '@/components/analytics/TrackedLink';
import type { ArtEvent } from '@/types';
import { MONTH_NAMES } from '@/lib/calendarUtils';
import { formatDateShort, MONTH_ABBR } from '@/lib/format';
import { eventTypeColors } from '@/components/calendar/EventTypeBadge';
import { eventSlug } from '@/lib/slug';
import { EVENT_TYPES } from '@/lib/eventTypes';
import s from './Home.module.css';

function placeLabel(e: ArtEvent): string {
  const parts = [e.city, e.country].filter(Boolean);
  return parts.length ? parts.join(', ') : 'Virtual';
}

// Figma "Event card" 433:1702, variant "Small" (433:1701): image with a
// month/day badge, then chip, date · time, title and place.
function Item({ event, position }: { event: ArtEvent; position: number }) {
  const slug = eventSlug(event);
  const [, m, d] = event.date.split('-').map(Number);
  return (
    <TrackedLink
      href={`/events/${slug}`}
      event="editor_choice_click"
      params={{ item: slug, position }}
      className={s.item}
    >
      <div className={s.img}>
        {event.image && (
          // eslint-disable-next-line @next/next/no-img-element -- scraped remote images, as in EventCard
          <img src={event.image} alt="" />
        )}
        {m && d ? (
          <div className={s.dateBadge} aria-hidden>
            <span>{MONTH_ABBR[m - 1]}</span>
            <span>{d}</span>
          </div>
        ) : null}
      </div>
      <div className={s.body}>
        <span className={s.chip}>{eventTypeColors[event.type]?.label ?? event.type}</span>
        <p className={s.meta}>
          {formatDateShort(event.date)}
          {event.startTime && ` · ${event.startTime}`}
        </p>
        <h3 className={s.title}>{event.title}</h3>
        <p className={s.meta}>{placeLabel(event)}</p>
      </div>
    </TrackedLink>
  );
}

/** "Editor's choice in November" (Figma "Home page" 523:9895): four equal event
 *  cards on a #F2EFE4 band, with links to the type hubs on the label row. */
export default function EditorChoice({
  events,
  curated,
  month,
  activeTypes,
}: {
  events: ArtEvent[];
  curated: boolean;
  /** 1–12 */
  month: number;
  activeTypes: string[];
}) {
  if (!events.length) return null;
  const hubs = EVENT_TYPES.filter((t) => activeTypes.includes(t.type));

  return (
    <section id="this-month" aria-labelledby="editor-choice" className={s.band}>
      <div className={`${s.wrap} ${s.label}`}>
        <h2 id="editor-choice">
          {curated ? 'Editor’s choice' : 'Coming up'} in <Link href="/calendar">{MONTH_NAMES[month - 1]}</Link>
        </h2>
        {hubs.length > 0 && (
          <nav aria-label="Event types" className={s.tags}>
            {hubs.map((t) => (
              <Link key={t.slug} href={`/${t.slug}`}>
                #{t.slug}
              </Link>
            ))}
          </nav>
        )}
      </div>

      <div className={`${s.wrap} ${s.grid}`}>
        {events.map((e, i) => (
          <Item key={e.id} event={e} position={i + 1} />
        ))}
      </div>
    </section>
  );
}

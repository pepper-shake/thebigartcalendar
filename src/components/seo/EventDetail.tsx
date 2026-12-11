import Link from 'next/link';
import { ArtEvent } from '@/types';
import { EventImage } from '@/components/events/EventImage';
import ImGoingButton from '@/components/events/ImGoingButton';
import { MONTH_NAMES } from '@/lib/calendarUtils';
import { typeMeta } from '@/lib/eventTypes';
import { eventSlug } from '@/lib/slug';
import { storyFor } from '@/data/event-stories';
import s from './EventDetail.module.css';

// Server-rendered event panel (Figma "Event — Upcoming · logged out" 516:8586,
// panel 516:8725): a cream #F2EFE4 panel with the details on the left — title, date
// line, address, description, organiser / venue chips, #tags, the "Book on
// organiser site ↗" / "I'm going" buttons and a note under them — and a
// 568×630 image on the right (image first, stacked, below 1024px). Semantic
// <h1> and internal links keep it indexable (this is the content behind the
// JSON-LD).

const TYPE_WORDS = ['workshop', 'workshops', 'exhibition', 'gallery', 'fair', 'performance', 'auction', 'event', 'art'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Waiting-list city for the "I'm going" pop-up, from the event's city. */
function waitlistCity(city?: string | null): string {
  const c = (city ?? '').toLowerCase();
  if (c === 'lisbon' || c === 'lisboa') return 'lisbon';
  if (c === 'porto' || c === 'oporto') return 'porto';
  return 'elsewhere';
}

/** "2026-12-05" → "Sat 5 December" (plus the year when it isn't this year). */
function dayLabel(iso: string, thisYear: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const weekday = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${weekday} ${d} ${MONTH_NAMES[m - 1]}${y === thisYear ? '' : ` ${y}`}`;
}

/** The "I'm going" pop-up's short date: "Sat 5 Dec", "Sat 5 Dec – Sun 6 Dec",
 *  or "Until Mon 29 Mar 2027" once a multi-day event has started. */
function popupDate(start: string, end: string | undefined, today: string, thisYear: number): string {
  const short = (iso: string) => dayLabel(iso, thisYear).replace(/^(\w+ \d+ \w{3})\w*/, '$1');
  if (!end || end === start) return short(start);
  return start < today ? `Until ${short(end)}` : `${short(start)} – ${short(end)}`;
}

export default function EventDetail({ event }: { event: ArtEvent }) {
  // City and type tags (#lisbon, #workshop) repeat what the page already says,
  // so only topic tags (#ceramics, #embroidery) are shown.
  const redundant = new Set([event.city, event.country, ...TYPE_WORDS].filter(Boolean).map((x) => x!.toLowerCase()));
  const tags = (event.tags ?? []).filter((t) => !redundant.has(t.toLowerCase()));

  // A finished event's image is shown in grayscale (it's kept for reference but
  // no longer promoted), and the booking buttons give way to the source link.
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  const isPast = (event.endDate ?? event.date) < todayStr;

  // "Sat 5 December · 10:00–13:00 (in person) · €35"; multi-day events show
  // the date range.
  const year = now.getFullYear();
  const dates =
    event.endDate && event.endDate !== event.date
      ? `${dayLabel(event.date, year)} – ${dayLabel(event.endDate, year)}`
      : dayLabel(event.date, year);
  const time = event.startTime ? (event.endTime ? `${event.startTime}–${event.endTime}` : event.startTime) : '';
  const attendance = event.city || event.venue ? 'in person' : 'online';
  const metaLine = `${dates}${time ? ` · ${time}` : ''} (${attendance})${event.price ? ` · ${event.price}` : ''}`;

  // "Studio Barro, Rua da Rosa 12, Lisbon": the venue leads unless the
  // address already names it; without an address, "Venue, City".
  const addressParts = [event.address || event.city].filter(Boolean);
  if (event.venue && !(event.address ?? '').toLowerCase().includes(event.venue.toLowerCase())) {
    addressParts.unshift(event.venue);
  }
  const where = addressParts.join(', ');

  // Organiser / venue chips ("Organiser: Studio Barro"). A linked place
  // (/places/<slug>) wins over the external website. The organiser can also
  // come from a place matched on the source name (e.g. an Instagram-sourced
  // event with no organiser field).
  const chip = (key: string, label: string, place?: { slug: string }, url?: string) =>
    place ? (
      <Link key={key} href={`/places/${place.slug}`} className={s.chip}>
        {label}
      </Link>
    ) : url ? (
      <a key={key} href={url} target="_blank" rel="noopener noreferrer" className={s.chip}>
        {label}
      </a>
    ) : (
      <span key={key} className={s.chip}>
        {label}
      </span>
    );
  const organiserName = event.organiserName ?? event.organiserPlace?.name;
  const story = storyFor(event);

  // Booking happens on the organiser's own page: the ticket link, else the
  // page the event was scraped from.
  const bookingUrl = event.ticketsUrl || event.sourceUrl;

  return (
    <div className={s.panel}>
      <div className={s.image}>
        <EventImage
          candidates={event.imageCandidates ?? []}
          alt={event.title}
          style={isPast ? { filter: 'grayscale(1)' } : undefined}
        />
      </div>

      <div className={s.details}>
        <h1 className={s.title}>{event.title}</h1>

        <div className={s.meta}>
          <p>{metaLine}</p>
          {where && <p className={s.address}>{where}</p>}
        </div>

        {/* Editorial story (docs/product/event-stories.md) above the
            organiser's own text, which then gets a small "From the organiser"
            label so the two voices are told apart. */}
        {story && (
          <section className={s.story} aria-label="Why go">
            <p>{story.body}</p>
            <p className={s.forYou}>
              <em>For you if</em> {story.forYouIf}
            </p>
          </section>
        )}

        {event.description && (
          <div className={s.organiserText}>
            {story && <p className={s.label}>From the organiser</p>}
            <p className={s.description}>{event.description}</p>
          </div>
        )}

        {(organiserName || event.venue) && (
          <div className={s.chips}>
            {organiserName && chip('organiser', `Organiser: ${organiserName}`, event.organiserPlace, event.organiserUrl)}
            {event.venue && chip('venue', `Venue: ${event.venue}`, event.venuePlace, event.venueUrl)}
          </div>
        )}

        {tags.length > 0 && (
          <ul className={s.tags}>
            {tags.map((t) => (
              <li key={t}>#{t}</li>
            ))}
          </ul>
        )}

        {isPast ? (
          event.sourceUrl && (
            <div className={s.actions}>
              <a href={event.sourceUrl} target="_blank" rel="noopener noreferrer" className={s.secondary}>
                Organiser’s page ↗
              </a>
            </div>
          )
        ) : (
          <>
            <div className={s.actions}>
              {bookingUrl && (
                <a href={bookingUrl} target="_blank" rel="noopener noreferrer" className={s.primary}>
                  Book on organiser site ↗
                </a>
              )}
              {/* Going together is a coming community feature, so the button
                  opens a waiting-list pop-up for this event. */}
              <ImGoingButton
                className={s.secondary}
                eventSlug={eventSlug(event)}
                label={`${event.title} · ${popupDate(event.date, event.endDate, todayStr, year)}`}
                noun={typeMeta(event.type).label.toLowerCase()}
                city={waitlistCity(event.city)}
                bookingUrl={bookingUrl || undefined}
              />
            </div>
            <p className={s.note}>
              {bookingUrl && 'Booking happens on the organiser’s site. '}“I’m going” asks you to join first
            </p>
          </>
        )}
      </div>
    </div>
  );
}

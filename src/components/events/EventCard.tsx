'use client';

import Link, { useLinkStatus } from 'next/link';
import { ArtEvent } from '@/types';
import { eventTypeColors } from '@/components/calendar/EventTypeBadge';
import { EventImage } from '@/components/events/EventImage';
import { formatDateShort, MONTH_ABBR } from '@/lib/format';
import { eventSlug } from '@/lib/slug';
import { mediumLabel, mediumOf } from '@/lib/medium';

// The site's one event card (Figma "Event card" 512:7958, calendar page
// 512:7692): a full-width sand row, the image on the left with a month/day
// badge, the text on the right. Phones stack the image on top; the row layout
// starts at md. Used by the calendar feed, workshops, the city/type hubs and
// the place/event page bands.

interface Props {
  event: ArtEvent;
  /** Text-only card: no image or badge (place pages can opt in, e.g. Disco Wheel). */
  hideImage?: boolean;
  /** The day (YYYY-MM-DD) the card is listed under in the calendar. A
   *  multi-day event repeats under each day it's on, and its date line and
   *  badge show that day instead of the start date. */
  day?: string;
}

const SCHEME = { bg: '#E5E1D3', fg: '#5A1F2E', date: '#8F696D', kind: 'rgb(90 31 46 / 0.62)', venue: '#6B3743' };
// Finished events (still listed on earlier calendar days) turn grey.
const PAST_SCHEME = { bg: '#E5E1D3', fg: '#72696C', date: 'rgb(114 105 108 / 0.7)', kind: 'rgb(114 105 108 / 0.7)', venue: '#72696C' };

const metaStyle: React.CSSProperties = {
  fontFamily: 'var(--font-meta)',
  fontWeight: 400,
  fontSize: 16,
  lineHeight: '18px',
};

/** Today as YYYY-MM-DD, for lexicographic comparison against event dates. */
function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** "Workshop · Ceramics · €35": type, medium, price. */
function kindLine(event: ArtEvent, typeLabel: string): string {
  return [typeLabel, mediumLabel(mediumOf(event)), event.price].filter(Boolean).join(' · ');
}

/** "Studio Barro, Lisbon", or "Lisbon, Portugal" when there's no venue. */
function venueLine(event: ArtEvent): string {
  if (!event.venue) {
    const parts = [event.city, event.country].filter(Boolean);
    return parts.length ? parts.join(', ') : 'Virtual';
  }
  return event.city && !event.venue.includes(event.city) ? `${event.venue}, ${event.city}` : event.venue;
}

function CardBody({ event, hideImage, isPast, day }: { event: ArtEvent; hideImage: boolean; isPast: boolean; day?: string }) {
  const scheme = isPast ? PAST_SCHEME : SCHEME;
  const typeLabel = eventTypeColors[event.type]?.label ?? event.type;
  const date = day ?? event.date;
  const [, m, d] = date.split('-').map(Number);
  // The fallback ladder heals dead image URLs; with none at all, a blank panel.
  const candidates = event.imageCandidates?.length ? event.imageCandidates : event.image ? [event.image] : [];
  return (
    <div
      // A gentle zoom on hover: the card spans the page.
      className="w-full flex flex-col md:flex-row items-stretch gap-4 p-3 md:p-4 transition-transform duration-[250ms] ease-out group-hover:scale-[1.005]"
      style={{ backgroundColor: scheme.bg, color: scheme.fg }}
    >
      {!hideImage && (
        <div className="relative flex-none w-full aspect-[4/3] md:aspect-auto md:w-[40%] md:h-[300px] lg:w-[482px] lg:h-[360px] overflow-hidden">
          {candidates.length ? (
            <EventImage
              candidates={candidates}
              // Decorative: the title is right beside it, inside the same link.
              alt=""
              loading="lazy"
              className="w-full h-full object-cover"
              style={isPast ? { filter: 'grayscale(1)' } : undefined}
            />
          ) : (
            <div className="w-full h-full" style={{ backgroundColor: '#FBFAF6' }} />
          )}
          {m && d ? (
            <div
              aria-hidden
              className="absolute flex flex-col items-center justify-center text-center"
              style={{
                left: 16,
                top: 16,
                width: 62,
                height: 62,
                gap: 2,
                backgroundColor: '#F2EFE4',
                color: scheme.fg,
                fontFamily: 'var(--font-meta)',
                lineHeight: '18px',
              }}
            >
              <span style={{ fontWeight: 400, fontSize: 16 }}>{MONTH_ABBR[m - 1]}</span>
              <span style={{ fontWeight: 600, fontSize: 18 }}>{d}</span>
            </div>
          ) : null}
        </div>
      )}

      <div className={`flex-1 min-w-0 flex flex-col items-start gap-5 md:gap-6 ${hideImage ? 'p-2 md:p-4' : 'px-1 pb-2 md:px-0 md:py-4'}`}>
        <p style={{ ...metaStyle, color: scheme.date }}>
          {formatDateShort(date)}
          {event.startTime && ` · ${event.startTime}`}
        </p>
        <div className="w-full flex flex-col gap-2 md:gap-[14px]">
          <p
            className="text-[18px] md:text-[22px]"
            style={{ fontFamily: 'var(--font-meta)', fontWeight: 400, lineHeight: 1.2, color: scheme.kind }}
          >
            {kindLine(event, typeLabel)}
          </p>
          <h3
            className="line-clamp-3 text-[28px] leading-[32px] md:text-[34px] md:leading-[36px]"
            style={{ fontFamily: 'var(--font-serif)', fontWeight: 500, letterSpacing: '-0.02em' }}
          >
            {event.title}
          </h3>
        </div>
        <p style={{ ...metaStyle, color: scheme.venue }}>{venueLine(event)}</p>
      </div>
    </div>
  );
}

/** Fades the card as soon as it's clicked, while the event page loads, so a
 *  slow navigation doesn't look like a missed click (and invite more clicks).
 *  Always rendered, toggled by opacity, so nothing shifts. */
function PendingVeil() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 transition-opacity duration-150"
      style={{ backgroundColor: 'var(--page)', opacity: pending ? 0.5 : 0 }}
    />
  );
}

export default function EventCard({ event, hideImage = false, day }: Props) {
  // Past events stay visible (e.g. on earlier calendar days) but are shown in
  // grey and are NOT linked — we don't suggest navigating to them.
  const isPast = (event.endDate ?? event.date) < todayISO();
  const card = <CardBody event={event} hideImage={hideImage} isPast={isPast} day={day} />;

  if (isPast) return <div className="block w-full text-left">{card}</div>;

  return (
    <Link
      href={`/events/${eventSlug(event)}`}
      prefetch={false}
      className="group relative block w-full text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink"
    >
      {card}
      <PendingVeil />
    </Link>
  );
}

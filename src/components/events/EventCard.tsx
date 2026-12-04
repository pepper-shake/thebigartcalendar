'use client';

import Link, { useLinkStatus } from 'next/link';
import { ArtEvent } from '@/types';
import { eventTypeColors } from '@/components/calendar/EventTypeBadge';
import { getCardScheme } from '@/lib/eventColor';
import { formatDateShort, MONTH_ABBR } from '@/lib/format';
import { eventSlug } from '@/lib/slug';
import { mediumLabel, mediumOf } from '@/lib/medium';

function placeLabel(event: ArtEvent): string {
  const parts = [event.city, event.country].filter(Boolean);
  return parts.length ? parts.join(', ') : 'Virtual';
}

// Meta lines and the type chip are set in Geist (Figma card 285:4018).
const metaStyle: React.CSSProperties = {
  fontFamily: 'var(--font-meta)',
  fontWeight: 400,
  fontSize: 16,
  lineHeight: '18px',
};

interface Props {
  event: ArtEvent;
  /** Text-only card: no image, height fits the text (stretches to its row). */
  hideImage?: boolean;
  /** Calendar card (Figma "Event card" 433:1702): sand, chip / date / title /
   *  place, a fixed 350px image with a date badge. Otherwise the event's
   *  duotone scheme. `list` is the calendar page's full-width row (Figma
   *  512:7958). */
  variant?: 'scheme' | 'calendar' | 'list';
  /** Calendar and list only: the day (YYYY-MM-DD) the card is listed under. A
   *  multi-day event repeats under each day it's on, and its date line and
   *  badge show that day instead of the start date. */
  day?: string;
}

// Calendar card colours (Figma "Event card" 433:1702: "Big" 433:1981 and
// "Past event" 433:2573). Meta lines are the foreground at 50%.
const CALENDAR_SCHEME = {
  bg: '#E5E1D3', fg: '#5A1F2E', meta: 'rgb(90 31 46 / 0.5)', chip: '#D3CFA0', chipFg: '#514D1B',
};
const CALENDAR_PAST_SCHEME = {
  bg: '#E5E1D3', fg: '#72696C', meta: 'rgb(114 105 108 / 0.5)', chip: '#FBFAF6', chipFg: '#72696C',
};

/** Today as YYYY-MM-DD, for lexicographic comparison against event dates. */
function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Calendar card (Figma "Event card" 433:1702): sand block with chip, date
 *  line, title, place, then a 350px image with a month/day badge on it. */
function CalendarCardBody({ event, hideImage, isPast, typeLabel, day }: {
  event: ArtEvent; hideImage: boolean; isPast: boolean; typeLabel: string; day?: string;
}) {
  const scheme = isPast ? CALENDAR_PAST_SCHEME : CALENDAR_SCHEME;
  const date = day ?? event.date;
  const [, m, d] = date.split('-').map(Number);
  return (
    <div
      // Hover zoom as on the scheme card below.
      className="h-full w-full flex flex-col items-start transition-transform duration-[250ms] ease-out group-hover:scale-[1.015]"
      style={{ backgroundColor: scheme.bg, color: scheme.fg, padding: 24, gap: 16 }}
    >
      <span
        className="flex-none inline-block"
        style={{
          backgroundColor: scheme.chip,
          color: scheme.chipFg,
          fontFamily: 'var(--font-meta)',
          fontWeight: 500,
          fontSize: 12,
          lineHeight: '12px',
          padding: '8px 12px',
          whiteSpace: 'nowrap',
        }}
      >
        {typeLabel}
      </span>

      <p className="flex-none w-full" style={{ ...metaStyle, color: scheme.meta }}>
        {formatDateShort(date)}
        {event.startTime && ` · ${event.startTime}`}
      </p>

      {/* Title — Newsreader Medium, max 2 lines, ellipsis beyond */}
      <h3
        className="line-clamp-2 flex-none w-full"
        style={{
          fontFamily: 'var(--font-serif)',
          fontWeight: 500,
          fontSize: 32,
          lineHeight: '36px',
          letterSpacing: '-0.64px',
        }}
      >
        {event.title}
      </h3>

      <p className="flex-none w-full" style={{ ...metaStyle, color: scheme.meta }}>
        {placeLabel(event)}
      </p>

      {/* Image pinned to the card's foot, so chips and images line up across a
          row even when one title runs to a single line. */}
      {!hideImage && (
        <div className="relative flex-none mt-auto w-full overflow-hidden" style={{ height: 350 }}>
          {event.image ? (
            <img
              src={event.image}
              // Decorative: the title is right above, inside the same link.
              alt=""
              className="w-full h-full object-cover"
              style={isPast ? { filter: 'grayscale(1)' } : undefined}
            />
          ) : (
            <div className="w-full h-full" style={{ backgroundColor: '#FBFAF6' }} />
          )}
          {/* Month/day badge, 12px in from the image's top-left corner */}
          {m && d ? (
            <div
              aria-hidden
              className="absolute flex flex-col items-center justify-center text-center"
              style={{
                left: 12,
                top: 12,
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
    </div>
  );
}

// List card (Figma "Event card" 512:7958, calendar page 512:7692).
const LIST_SCHEME = { bg: '#E5E1D3', fg: '#5A1F2E', date: '#8F696D', kind: 'rgb(90 31 46 / 0.62)', venue: '#6B3743' };
const LIST_PAST_SCHEME = { bg: '#E5E1D3', fg: '#72696C', date: 'rgb(114 105 108 / 0.7)', kind: 'rgb(114 105 108 / 0.7)', venue: '#72696C' };

/** "Workshop · Ceramics · €35": type, medium, price. */
function kindLine(event: ArtEvent, typeLabel: string): string {
  return [typeLabel, mediumLabel(mediumOf(event)), event.price].filter(Boolean).join(' · ');
}

/** "Studio Barro, Lisbon", or "Lisbon, Portugal" when there's no venue. */
function venueLine(event: ArtEvent): string {
  if (!event.venue) return placeLabel(event);
  return event.city && !event.venue.includes(event.city) ? `${event.venue}, ${event.city}` : event.venue;
}

/** Calendar list card (Figma "Event card" 512:7958): sand row, image on the
 *  left with a month/day badge, text on the right. Phones stack the image on
 *  top; the row layout starts at md. */
function ListCardBody({ event, isPast, typeLabel, day }: {
  event: ArtEvent; isPast: boolean; typeLabel: string; day?: string;
}) {
  const scheme = isPast ? LIST_PAST_SCHEME : LIST_SCHEME;
  const date = day ?? event.date;
  const [, m, d] = date.split('-').map(Number);
  return (
    <div
      // A gentler zoom than the grid cards: this card spans the page.
      className="w-full flex flex-col md:flex-row items-stretch gap-4 p-3 md:p-4 transition-transform duration-[250ms] ease-out group-hover:scale-[1.005]"
      style={{ backgroundColor: scheme.bg, color: scheme.fg }}
    >
      <div className="relative flex-none w-full aspect-[4/3] md:aspect-auto md:w-[40%] md:h-[300px] lg:w-[482px] lg:h-[360px] overflow-hidden">
        {event.image ? (
          <img
            src={event.image}
            // Decorative: the title is right beside it, inside the same link.
            alt=""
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

      <div className="flex-1 min-w-0 flex flex-col items-start gap-5 md:gap-6 px-1 pb-2 md:px-0 md:py-4">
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

export default function EventCard({ event, hideImage = false, variant = 'scheme', day }: Props) {
  const calendar = variant === 'calendar';
  const scheme = getCardScheme(event);
  const typeLabel = eventTypeColors[event.type]?.label ?? event.type;

  // Past events stay visible (e.g. on earlier calendar months) but are shown
  // in grayscale and are NOT linked — we don't suggest navigating to them.
  const isPast = (event.endDate ?? event.date) < todayISO();

  // Figma card (285:4018): a flat, square duotone block — one background, one
  // foreground for everything inside it. 552px tall; the image takes the rest.
  const card = variant === 'list' ? (
    <ListCardBody event={event} isPast={isPast} typeLabel={typeLabel} day={day} />
  ) : calendar ? (
    <CalendarCardBody event={event} hideImage={hideImage} isPast={isPast} typeLabel={typeLabel} day={day} />
  ) : (
      <div
        // Hover: the whole card zooms 1.5% (Style Reference "subtle zoom"). A
        // transform, so the grid never reflows — it grows ~3px per side into
        // the 16px gap. Past cards aren't links, so they have no group hover.
        className={`${hideImage ? 'h-full ' : ''}w-full flex flex-col items-start transition-transform duration-[250ms] ease-out group-hover:scale-[1.015]`}
        style={{
          backgroundColor: scheme.bg,
          color: scheme.fg,
          padding: 24,
          gap: 16,
          height: hideImage ? undefined : 552,
        }}
      >
        {/* Event type chip */}
        <div className="flex-none">
          <span
            className="inline-block"
            style={{
              backgroundColor: scheme.chip,
              fontFamily: 'var(--font-meta)',
              fontWeight: 400,
              fontSize: 14,
              lineHeight: '14px',
              padding: '8px 16px',
              whiteSpace: 'nowrap',
            }}
          >
            {typeLabel}
          </span>
        </div>

        {/* Title — light serif, max 2 lines, ellipsis beyond */}
        <h3
          className="line-clamp-2 flex-none w-full"
          style={{
            fontFamily: 'var(--font-serif)',
            fontWeight: 300,
            fontSize: 32,
            lineHeight: '36px',
            letterSpacing: '-0.64px',
          }}
        >
          {event.title}
        </h3>

        {/* Place and date · time (the venue's local time) */}
        <div className="flex-none flex flex-col w-full" style={{ gap: 8 }}>
          <p className="w-full" style={metaStyle}>
            {placeLabel(event)}
          </p>
          <p className="w-full" style={metaStyle}>
            {formatDateShort(event.date)}
            {event.startTime && ` · ${event.startTime}`}
          </p>
        </div>

        {/* Image — square-cornered, grows to fill remaining space */}
        {!hideImage && (
          <div className="flex-1 min-h-0 w-full overflow-hidden">
            {event.image ? (
              <img
                src={event.image}
                // Decorative: the title is right above, inside the same link.
                alt=""
                className="w-full h-full object-cover"
                style={isPast ? { filter: 'grayscale(1)' } : undefined}
              />
            ) : (
              <div className="w-full h-full" style={{ backgroundColor: 'var(--page)' }} />
            )}
          </div>
        )}
      </div>
  );

  // Past events render as a non-interactive card (no link); current events link
  // to their detail page with the hover treatment.
  if (isPast) {
    return <div className={`${hideImage || calendar ? 'h-full ' : ''}block w-full text-left`}>{card}</div>;
  }

  return (
    <Link
      href={`/events/${eventSlug(event)}`}
      prefetch={false}
      className={`${hideImage || calendar ? 'h-full ' : ''}group relative block w-full text-left focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-ink`}
    >
      {card}
      <PendingVeil />
    </Link>
  );
}

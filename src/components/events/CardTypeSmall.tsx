import Link from 'next/link';
import TrackedLink from '@/components/analytics/TrackedLink';
import { EventImage } from '@/components/events/EventImage';
import type { ArtEvent } from '@/types';
import { eventKindLine, eventVenueLine } from '@/lib/eventLabels';
import { formatDateShort, MONTH_ABBR } from '@/lib/format';
import { eventSlug } from '@/lib/slug';
import s from './CardTypeSmall.module.css';

/** "Card type small" (Figma "Event card" 433:1702, variant "Small"; used in
 *  Editor's choice 523:9895): a 310:240 image with a month/day badge, then
 *  12px apart the kind chip ("Workshop · Ceramics · €35"), date · time, the
 *  title and the venue ("Studio Barro, Lisbon"). It fills its grid cell, and
 *  the whole card links to the event page. Pass `track` to send a GA event on
 *  click. */
export default function CardTypeSmall({
  event,
  className,
  track,
}: {
  event: ArtEvent;
  className?: string;
  track?: { event: string; params: Record<string, string | number> };
}) {
  const href = `/events/${eventSlug(event)}`;
  const [, m, d] = event.date.split('-').map(Number);
  // The given image first (an editor's pick may override it), then the
  // event's own fallback ladder, so a dead URL heals instead of showing blank.
  const candidates = [...new Set([event.image, ...(event.imageCandidates ?? [])].filter((u): u is string => !!u))];
  const classes = className ? `${s.card} ${className}` : s.card;

  const body = (
    <>
      <div className={s.img}>
        {candidates.length > 0 && <EventImage candidates={candidates} alt="" loading="lazy" />}
        {m && d ? (
          <div className={s.dateBadge} aria-hidden>
            <span>{MONTH_ABBR[m - 1]}</span>
            <span>{d}</span>
          </div>
        ) : null}
      </div>
      <div className={s.body}>
        <span className={s.chip}>{eventKindLine(event)}</span>
        <p className={s.meta}>
          {formatDateShort(event.date)}
          {event.startTime && ` · ${event.startTime}`}
        </p>
        <h3 className={s.title}>{event.title}</h3>
        <p className={s.meta}>{eventVenueLine(event)}</p>
      </div>
    </>
  );

  return track ? (
    <TrackedLink href={href} event={track.event} params={track.params} className={classes}>
      {body}
    </TrackedLink>
  ) : (
    <Link href={href} prefetch={false} className={classes}>
      {body}
    </Link>
  );
}

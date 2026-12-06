import Link from 'next/link';
import TrackedLink from '@/components/analytics/TrackedLink';
import { EventImage } from '@/components/events/EventImage';
import PendingVeil from '@/components/events/PendingVeil';
import type { ArtEvent } from '@/types';
import { eventKindLine, eventVenueLine } from '@/lib/eventLabels';
import { formatDateShort, MONTH_ABBR } from '@/lib/format';
import { eventSlug } from '@/lib/slug';
import s from './CardType.module.css';

export type CardTypeVariant = 'small' | 'medium' | 'large';

/** "Card type" (Figma "Event card" 433:1702), three variants:
 *  - small (433:1701): a 310:240 image with the month/day badge, then 12px
 *    apart the kind chip, date · time, a 24px title and the venue. No block.
 *  - medium (433:1981): a sand #E5E1D3 block, 24px padded, the image (393:350)
 *    on top, then 16px apart the chip, date · time, a 32px title, the venue
 *    and the "I'm going" button.
 *  - large (526:10722): the same block laid out as a row from 768px: a
 *    482×350 image on the left, text on the right with the button (and the
 *    "N going" avatars, when a count is given) pinned to the bottom. Phones
 *    stack it like medium.
 *  The title link stretches over the whole card, so the card is one click
 *  target, faded while the event page loads; the button sits above it. It
 *  opens the waiting list (going together is a coming community feature), or
 *  `cta.href` when given.
 *  Pass `track` to send a GA event on click. */
export default function CardType({
  event,
  variant = 'small',
  className,
  track,
  cta,
  goingCount,
}: {
  event: ArtEvent;
  variant?: CardTypeVariant;
  className?: string;
  track?: { event: string; params: Record<string, string | number> };
  /** Medium/large button. Defaults to "I’m going" → /waiting-list. */
  cta?: { label?: string; href?: string };
  /** Large only: "N going" with three avatars. Hidden when absent or 0. */
  goingCount?: number;
}) {
  const href = `/events/${eventSlug(event)}`;
  const [, m, d] = event.date.split('-').map(Number);
  // The given image first (an editor's pick may override it), then the
  // event's own fallback ladder, so a dead URL heals instead of showing blank.
  const candidates = [...new Set([event.image, ...(event.imageCandidates ?? [])].filter((u): u is string => !!u))];
  const classes = [s.card, s[variant], className].filter(Boolean).join(' ');

  const titleLink = track ? (
    <TrackedLink href={href} event={track.event} params={track.params} className={s.link}>
      {event.title}
      <PendingVeil />
    </TrackedLink>
  ) : (
    <Link href={href} prefetch={false} className={s.link}>
      {event.title}
      <PendingVeil />
    </Link>
  );

  const image = (
    <div className={s.img}>
      {candidates.length > 0 && <EventImage candidates={candidates} alt="" loading="lazy" />}
      {m && d ? (
        <div className={s.dateBadge} aria-hidden>
          <span>{MONTH_ABBR[m - 1]}</span>
          <span>{d}</span>
        </div>
      ) : null}
    </div>
  );

  const info = (
    <>
      <span className={s.chip}>{eventKindLine(event)}</span>
      <p className={s.meta}>
        {formatDateShort(event.date)}
        {event.startTime && ` · ${event.startTime}`}
      </p>
      <h3 className={s.title}>{titleLink}</h3>
      <p className={s.meta}>{eventVenueLine(event)}</p>
    </>
  );

  if (variant === 'small') {
    return (
      <article className={classes}>
        {image}
        <div className={s.body}>{info}</div>
      </article>
    );
  }

  const ctaHref = cta?.href ?? '/waiting-list';
  const ctaLabel = cta?.label ?? 'I’m going';
  const button = /^https?:\/\//.test(ctaHref) ? (
    <a href={ctaHref} className={s.button} target="_blank" rel="noopener noreferrer">
      {ctaLabel}
    </a>
  ) : (
    <Link href={ctaHref} prefetch={false} className={s.button}>
      {ctaLabel}
    </Link>
  );

  if (variant === 'medium') {
    return (
      <article className={classes}>
        {image}
        {info}
        {button}
      </article>
    );
  }

  return (
    <article className={classes}>
      {image}
      <div className={s.side}>
        <div className={s.body}>{info}</div>
        <div className={s.actions}>
          {button}
          {goingCount ? (
            <div className={s.going}>
              <span className={s.avatars} aria-hidden>
                <span />
                <span />
                <span />
              </span>
              {goingCount} going
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

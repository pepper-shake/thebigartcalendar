import Link from 'next/link';
import { type Place } from '@/db/schema';
import { EventImage } from '@/components/events/EventImage';
import { categoryLabel } from '@/lib/places';
import { SITE_DEFAULT_IMAGE } from '@/lib/organiser-images';
import s from './PlaceCard.module.css';

/** Server-rendered card linking to a place page — the crawlable path from
 *  /places to each /places/<slug> (Figma "Places" 526:10965). The name link
 *  stretches over the whole card, so the card is one click target. */
export default function PlaceCard({ place, upcomingCount }: { place: Place; upcomingCount: number }) {
  const where = [place.city, place.country].filter(Boolean).join(', ');
  return (
    <article className={s.card}>
      <div className={s.img}>
        <EventImage
          candidates={[place.imageUrl, SITE_DEFAULT_IMAGE].filter((u): u is string => !!u)}
          alt=""
          loading="lazy"
        />
        {upcomingCount > 0 && (
          <span className={s.tag}>
            {upcomingCount} upcoming event{upcomingCount === 1 ? '' : 's'}
          </span>
        )}
      </div>
      <p className={s.meta}>{categoryLabel(place.category)}</p>
      <h2 className={s.name}>
        <Link href={`/places/${place.slug}`} className={s.link}>
          {place.name}
        </Link>
      </h2>
      {where && <p className={s.meta}>{where}</p>}
      <span className={s.view} aria-hidden>
        View place
      </span>
    </article>
  );
}

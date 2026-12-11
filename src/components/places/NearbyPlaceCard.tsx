import Link from 'next/link';
import { type Place } from '@/db/schema';
import { EventImage } from '@/components/events/EventImage';
import { categoryLabel } from '@/lib/places';
import { SITE_DEFAULT_IMAGE } from '@/lib/organiser-images';
import s from './NearbyPlaceCard.module.css';

/** "More places in ‹city›" card on a place page (Figma "Place — Logged out"
 *  531:12911; the header menu's place card 526:12064 with a 240px photo):
 *  a sand block with the category chip and "N upcoming events", the name,
 *  the photo and the city. The name link covers the whole card. */
export default function NearbyPlaceCard({ place, upcomingCount }: { place: Place; upcomingCount: number }) {
  const where = [place.city, place.country].filter(Boolean).join(', ');
  return (
    <article className={s.card}>
      <div className={s.type}>
        <span className={s.chip}>{categoryLabel(place.category)}</span>
        {upcomingCount > 0 && (
          <span className={s.count}>
            {upcomingCount} upcoming event{upcomingCount === 1 ? '' : 's'}
          </span>
        )}
      </div>
      <h3 className={s.name}>
        <Link href={`/places/${place.slug}`} className={s.link}>
          {place.name}
        </Link>
      </h3>
      <div className={s.img}>
        <EventImage
          candidates={[place.imageUrl, SITE_DEFAULT_IMAGE].filter((u): u is string => !!u)}
          alt=""
          loading="lazy"
        />
      </div>
      {where && <p className={s.where}>{where}</p>}
    </article>
  );
}

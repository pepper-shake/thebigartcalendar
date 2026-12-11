import Link from 'next/link';
import { type Place, type OpeningHours } from '@/db/schema';
import { type ArtEvent } from '@/types';
import { EventImage } from '@/components/events/EventImage';
import TrackedLink from '@/components/analytics/TrackedLink';
import { categoryLabel } from '@/lib/places';
import { typeMeta } from '@/lib/eventTypes';
import { citySlug } from '@/lib/slug';
import { SITE_DEFAULT_IMAGE } from '@/lib/organiser-images';
import s from './PlaceDetail.module.css';

// Server-rendered place panel (Figma "Place — Logged out" 531:12372, panel
// 531:12383): a cream #F2EFE4 panel with the details on the left — chips
// (the place's category, then the kinds of event it has coming up), the
// title, the address with "Open in Maps ↗" / city / hours, the description,
// website and Instagram, and the "Follow this place" / "See all N events"
// buttons — and a 568×630 image on the right (image first, stacked, below
// 1024px). Figma's "N members follow" avatars are left out: there are no
// accounts yet.

const DAYS: [keyof OpeningHours, string][] = [
  ['mon', 'Mon'], ['tue', 'Tue'], ['wed', 'Wed'], ['thu', 'Thu'],
  ['fri', 'Fri'], ['sat', 'Sat'], ['sun', 'Sun'],
];

function mapUrl(place: Place): string | null {
  if (place.lat != null && place.lng != null) {
    return `https://www.google.com/maps/search/?api=1&query=${place.lat},${place.lng}`;
  }
  const q = [place.name, place.address, place.city, place.country].filter(Boolean).join(', ');
  return place.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : null;
}

/** "https://www.amazonas-events.com/" → "amazonas-events.com". */
function hostLabel(url: string): string {
  try {
    const u = new URL(url);
    const path = u.pathname.replace(/\/$/, '');
    return u.hostname.replace(/^www\./, '') + path;
  } catch {
    return url;
  }
}

/** "https://www.instagram.com/amazonas.events/" → "@amazonas.events". */
function igHandle(url: string): string {
  try {
    const handle = new URL(url).pathname.split('/').filter(Boolean)[0];
    return handle ? `@${handle}` : 'Instagram';
  } catch {
    return 'Instagram';
  }
}

function Hours({ hours }: { hours: OpeningHours }) {
  const hasDays = DAYS.some(([d]) => hours[d]);
  return (
    <dl className={s.hours} aria-label="Opening hours">
      {hasDays &&
        DAYS.map(([d, label]) => (
          <div key={d} className="contents">
            <dt>{label}</dt>
            <dd>{hours[d] ?? 'Closed'}</dd>
          </div>
        ))}
      {hours.note && <dd className={hasDays ? s.hoursNote : undefined}>{hours.note}</dd>}
    </dl>
  );
}

export default function PlaceDetail({ place, upcoming }: { place: Place; upcoming: ArtEvent[] }) {
  const map = mapUrl(place);
  // Category first ("Studio"), then each kind of event on here, linked to
  // its hub ("Workshops" → /workshops).
  const types = [...new Set(upcoming.map((e) => e.type))].map(typeMeta);
  const count = upcoming.length;

  return (
    <div className={s.panel}>
      <div className={s.image}>
        <EventImage
          candidates={[place.imageUrl, SITE_DEFAULT_IMAGE].filter((u): u is string => !!u)}
          alt={place.name}
        />
      </div>

      <div className={s.details}>
        <div className={s.chips}>
          <Link href={`/places?category=${place.category ?? 'other'}`} className={s.chip}>
            {categoryLabel(place.category)}
          </Link>
          {types.map((t) => (
            <Link key={t.slug} href={`/${t.slug}`} className={s.chip}>
              {t.plural}
            </Link>
          ))}
        </div>

        <h1 className={s.title}>{place.name}</h1>

        <div className={s.address}>
          {place.address && <p className={s.street}>{place.address}</p>}
          <p className={s.links}>
            {map && (
              <a href={map} target="_blank" rel="noopener noreferrer">
                Open in Maps ↗
              </a>
            )}
            {place.city && <Link href={`/cities/${citySlug(place.city)}`}>{place.city}</Link>}
            {!place.openingHours && <span className={s.muted}>Opening hours not listed</span>}
          </p>
        </div>

        {place.description && <p className={s.description}>{place.description}</p>}

        {place.openingHours && <Hours hours={place.openingHours} />}

        {(place.websiteUrl || place.instagramUrl) && (
          <p className={s.web}>
            {place.websiteUrl && (
              <a href={place.websiteUrl} target="_blank" rel="noopener noreferrer">
                {hostLabel(place.websiteUrl)} ↗
              </a>
            )}
            {place.instagramUrl && (
              <a href={place.instagramUrl} target="_blank" rel="noopener noreferrer">
                {igHandle(place.instagramUrl)} ↗
              </a>
            )}
          </p>
        )}

        <div className={s.actions}>
          {/* Following is a coming community feature: it opens the waiting list. */}
          <TrackedLink
            href="/waiting-list"
            event="follow_place_click"
            params={{ place: place.slug }}
            className={s.primary}
          >
            Follow this place
          </TrackedLink>
          {count > 0 && (
            <a href="#upcoming" className={s.secondary}>
              See all {count} event{count === 1 ? '' : 's'}
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

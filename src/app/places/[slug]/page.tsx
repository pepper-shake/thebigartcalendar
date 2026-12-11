import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageShell from '@/components/seo/PageShell';
import Breadcrumbs from '@/components/seo/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import { Band, PAGE_INNER } from '@/components/layout/Band';
import CardType from '@/components/events/CardType';
import NearbyPlaceCard from '@/components/places/NearbyPlaceCard';
import PlaceDetail from '@/components/places/PlaceDetail';
import InstagramPosts from '@/components/places/InstagramPosts';
import { placeInstagramPosts } from '@/lib/place-instagram-posts';
import { getPlaceBySlug, listPlaces, categoryLabel } from '@/lib/places';
import { citySlug, eventSlug } from '@/lib/slug';
import { placeJsonLd } from '@/lib/jsonld';
import { OG_BASE, absoluteUrl, SITE_NAME } from '@/lib/site';
import { todayISO } from '@/lib/events';
import { type ArtEvent } from '@/types';

export const revalidate = 3600;

// Without generateStaticParams a dynamic segment renders on every request,
// whatever `revalidate` says. An empty list builds no pages up front but lets
// each place page be cached (ISR) on its first visit and served from cache after.
export function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const found = await getPlaceBySlug(slug);
  if (!found) return { title: 'Place not found' };
  const { place, upcoming } = found;

  const where = [place.city, place.country].filter(Boolean).join(', ');
  const name = where ? `${place.name}, ${place.city ?? place.country}` : place.name;
  // A search for a venue's name also shows the venue's own site, so lead with
  // what only we have — what's on there and when — to make ours worth the click.
  const count = upcoming.length ? upcomingCount(upcoming) : '';
  const title = count ? `${name}: ${count}` : name;
  const blurb = place.description?.replace(/\s+/g, ' ').trim() ?? '';
  const description = clip(
    count
      ? `Next: ${nextDates(upcoming, 2).map(upcomingLabel).join('; ')}. ${blurb}`
      : blurb || `${categoryLabel(place.category)}${where ? ` in ${where}` : ''} on ${SITE_NAME}.`,
  );
  const url = absoluteUrl(`/places/${slug}`);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      ...OG_BASE,
      title,
      description,
      url,
      ...(place.imageUrl ? { images: [{ url: place.imageUrl }] } : {}),
    },
  };
}

const MONTH_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-12-06" → "6 Dec" (upcoming, so the year is implied). */
function dayMonth(dateStr: string): string {
  const [, m, d] = dateStr.split('-').map(Number);
  return m && d ? `${d} ${MONTH_ABBR[m - 1]}` : dateStr;
}

/** "3 upcoming workshops" when they're all workshops, else "3 upcoming events". */
function upcomingCount(events: ArtEvent[]): string {
  const noun = events.every((e) => e.type === 'workshop') ? 'workshop' : 'event';
  return `${events.length} upcoming ${noun}${events.length === 1 ? '' : 's'}`;
}

/** The first event on each of the next `n` dates — repeat sessions and
 *  same-day duplicates would otherwise fill the snippet with one event. */
function nextDates(events: ArtEvent[], n: number): ArtEvent[] {
  const seen = new Set<string>();
  return events.filter((e) => !seen.has(e.date) && seen.add(e.date)).slice(0, n);
}

/** "Wax modelling (6 Dec)", or "… (until 12 Jan)" for one already running. */
function upcomingLabel(e: ArtEvent): string {
  const when = e.date < todayISO() && e.endDate ? `until ${dayMonth(e.endDate)}` : dayMonth(e.date);
  return `${e.title} (${when})`;
}

/** Trim to Google's ~155-char snippet at a word boundary. */
function clip(text: string, max = 155): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${(space > 0 ? cut.slice(0, space) : cut).replace(/[\s,;:.—-]+$/, '')}…`;
}

/** The aside next to "Upcoming here": the first event running this weekend
 *  ("This weekend: Christmas market"), else the next one ("Next: …, 6 Dec"). */
function weekendTeaser(events: ArtEvent[]): string | null {
  if (!events.length) return null;
  const today = todayISO();
  const [y, m, d] = today.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  const dow = t.getUTCDay(); // 0 = Sun
  const sat = new Date(t);
  sat.setUTCDate(t.getUTCDate() + (dow === 0 ? -1 : 6 - dow));
  const sun = new Date(sat);
  sun.setUTCDate(sat.getUTCDate() + 1);
  const iso = (x: Date) => x.toISOString().slice(0, 10);
  const from = iso(sat) < today ? today : iso(sat);
  const to = iso(sun);
  const weekend = events.find((e) => e.date <= to && (e.endDate ?? e.date) >= from);
  if (weekend) return `This weekend: ${weekend.title}`;
  const next = events.find((e) => e.date > to) ?? events[0];
  return `Next: ${next.title}, ${dayMonth(next.date < today ? today : next.date)}`;
}

// Per-place cap on the "Upcoming here" grid, keyed by slug (operator's call,
// 2026-10-25): Disco Wheel runs dozens of identical workshop dates, so it
// shows the next 6. Every other place shows all its upcoming events.
const UPCOMING_MAX: Record<string, number> = {
  'disco-wheel': 6,
};

/** Cards in "More places in ‹city›". */
const NEARBY = 3;

const OXBLOOD = '#5A1F2E';
const MUTED = 'rgb(90 31 46 / 0.62)';

// Figma "Place — Logged out" (531:12372), on the lighter cream #FAF9F3: a
// breadcrumb 8px under the header, the cream place panel, "Upcoming here ·
// N events" with small cards four to a row, then full-width "‹Place› on
// Instagram" (oxblood, blush heading) and "More places in ‹city›" with three
// place cards, then the footer. Figma's "December challenge" strip is not
// built (no challenge data yet).
export default async function PlacePage({ params }: Params) {
  const { slug } = await params;
  const found = await getPlaceBySlug(slug);
  if (!found) notFound();
  const { place, upcoming } = found;
  const igPosts = placeInstagramPosts(place.id);
  const igTitle = `${place.name} on Instagram`;
  const max = UPCOMING_MAX[slug];
  const shown = max ? upcoming.slice(0, max) : upcoming;
  const teaser = weekendTeaser(upcoming);

  // Other places in the same city, busiest (then with a photo) first.
  const nearby = place.city
    ? (await listPlaces({ city: citySlug(place.city) }))
        .filter((p) => p.place.id !== place.id)
        .sort((a, b) => b.upcomingCount - a.upcomingCount || Number(!!b.place.imageUrl) - Number(!!a.place.imageUrl))
        .slice(0, NEARBY)
    : [];

  return (
    <PageShell size="bleed">
      <span data-light-page hidden />
      <div
        className={`${PAGE_INNER} pt-2 flex flex-col gap-[42px] ${igPosts.length || nearby.length ? 'pb-12 lg:pb-[62px]' : 'pb-16 lg:pb-[120px]'}`}
      >
        <div className="flex flex-col gap-[26px]">
          <Breadcrumbs
            items={[
              { name: 'Calendar', href: '/calendar' },
              { name: 'Places', href: '/places' },
              { name: place.name, href: `/places/${slug}` },
            ]}
            colors={{ trail: MUTED, current: MUTED }}
            textStyle={{ fontFamily: 'var(--font-meta)', fontWeight: 400, fontSize: 14, lineHeight: '20px', columnGap: 6 }}
            className="py-2"
          />
          <PlaceDetail place={place} upcoming={upcoming} />
        </div>

        {shown.length > 0 && (
          <section id="upcoming" aria-labelledby="upcoming-heading" className="flex scroll-mt-28 flex-col gap-5" style={{ color: OXBLOOD }}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
              {/* Figma 531:12424: Newsreader 400, 36/42. */}
              <h2
                id="upcoming-heading"
                className="text-[28px] leading-[34px] lg:text-[36px] lg:leading-[42px]"
                style={{ fontFamily: 'var(--font-serif)', fontWeight: 400 }}
              >
                Upcoming here · {upcoming.length} event{upcoming.length === 1 ? '' : 's'}
              </h2>
              {teaser && (
                <p style={{ fontFamily: 'var(--font-meta)', fontWeight: 400, fontSize: 14, color: MUTED }}>{teaser}</p>
              )}
            </div>
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-[38px] lg:gap-y-[42px]">
              {shown.map((e, i) => (
                <CardType
                  key={e.id}
                  event={e}
                  track={{ event: 'place_event_click', params: { place: slug, item: eventSlug(e), position: i + 1 } }}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {igPosts.length > 0 && (
        <Band
          title={
            place.instagramUrl ? (
              <a href={place.instagramUrl} target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">
                {igTitle}
              </a>
            ) : (
              igTitle
            )
          }
          bg={OXBLOOD}
          fg="#E4B6D1"
        >
          <InstagramPosts posts={igPosts} />
        </Band>
      )}

      {nearby.length > 0 && (
        <section aria-labelledby="nearby-heading" className={`${PAGE_INNER} flex flex-col gap-4 py-12 lg:py-[62px]`} style={{ color: OXBLOOD }}>
          {/* Figma 531:12895: Newsreader 400, 36. */}
          <h2
            id="nearby-heading"
            className="text-[28px] leading-[34px] lg:text-[36px] lg:leading-[42px]"
            style={{ fontFamily: 'var(--font-serif)', fontWeight: 400 }}
          >
            More places in {place.city}
          </h2>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {nearby.map((p) => (
              <li key={p.place.id}>
                <NearbyPlaceCard place={p.place} upcomingCount={p.upcomingCount} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <JsonLd data={placeJsonLd(place, upcoming)} />
    </PageShell>
  );
}

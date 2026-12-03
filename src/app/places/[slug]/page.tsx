import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageShell from '@/components/seo/PageShell';
import Breadcrumbs from '@/components/seo/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import { Band, EventRow, PAGE_INNER } from '@/components/layout/Band';
import PlaceDetail from '@/components/places/PlaceDetail';
import InstagramPosts from '@/components/places/InstagramPosts';
import { placeInstagramPosts } from '@/lib/place-instagram-posts';
import { getPlaceBySlug, categoryLabel } from '@/lib/places';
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

// Figma "Place page" (416:3836): breadcrumb and the place panel on the page
// background, then full-width bands — "Upcoming events" (cream, oxblood
// heading, the calendar's sand cards) and the place's Instagram posts
// (oxblood, blush heading).

// Band colours are fixed from Figma, the same on every place page.
const UPCOMING_BAND = { bg: 'var(--page)', fg: '#5A1F2E' }; // cream / oxblood (416:3848)
const INSTAGRAM_BAND = { bg: '#5A1F2E', fg: '#E4B6D1' }; // oxblood / blush (416:3841)

// Per-place tweaks to the "Upcoming events" band, keyed by slug (operator's
// call, 2026-10-25). Disco Wheel runs dozens of identical workshop dates, all
// with the same studio photo as the panel above: show the next 6, text-only.
// Every other place shows all upcoming events with photos.
const UPCOMING_OVERRIDES: Record<string, { textOnly?: boolean; max?: number }> = {
  'disco-wheel': { textOnly: true, max: 6 },
};

export default async function PlacePage({ params }: Params) {
  const { slug } = await params;
  const found = await getPlaceBySlug(slug);
  if (!found) notFound();
  const { place, upcoming } = found;
  const igPosts = placeInstagramPosts(place.id);
  const igTitle = `${place.name} in IG`;
  const upcomingOverride = UPCOMING_OVERRIDES[slug] ?? {};

  return (
    <PageShell size="bleed">
      {/* Figma: breadcrumb 42px under the header bar, the panel 16px below it. */}
      {/* With no band below, the panel keeps a band's worth of space above the footer. */}
      <div className={`${PAGE_INNER} pt-8 lg:pt-[48px] ${upcoming.length || igPosts.length ? 'pb-4' : 'pb-12 lg:pb-[50px]'}`}>
        <Breadcrumbs
          items={[
            { name: 'Calendar', href: '/calendar' },
            { name: 'Places', href: '/places' },
            { name: place.name, href: `/places/${slug}` },
          ]}
          colors={{ trail: '#909090', current: '#5A1F2E' }}
          className="mb-6 lg:mb-[22px]"
        />
        <PlaceDetail place={place} />
      </div>

      {upcoming.length > 0 && (
        <Band title="Upcoming events" {...UPCOMING_BAND}>
          <EventRow
            events={upcomingOverride.max ? upcoming.slice(0, upcomingOverride.max) : upcoming}
            hideImages={upcomingOverride.textOnly}
          />
        </Band>
      )}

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
          {...INSTAGRAM_BAND}
        >
          <InstagramPosts posts={igPosts} />
        </Band>
      )}

      <JsonLd data={placeJsonLd(place, upcoming)} />
    </PageShell>
  );
}

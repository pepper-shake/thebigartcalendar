import type { Metadata } from 'next';
import Link from 'next/link';
import TrackedLink from '@/components/analytics/TrackedLink';
import NewsletterSignup from '@/components/home/NewsletterSignup';
import PageHeader from '@/components/layout/PageHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import PlaceCard from '@/components/places/PlaceCard';
import JsonLd from '@/components/seo/JsonLd';
import { breadcrumbJsonLd, linkListJsonLd } from '@/lib/jsonld';
import { listPlaces, categoryLabel, PLACE_CATEGORIES, type PlaceSummary } from '@/lib/places';
import { citySlug } from '@/lib/slug';
import { absoluteUrl, REGION, SITE_NAME } from '@/lib/site';

export const revalidate = 3600;

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { city, category } = await searchParams;
  return {
    title: `Art places across ${REGION}`,
    description: `Galleries, studios, museums and workshop spaces across ${REGION} on ${SITE_NAME} — with their upcoming art events.`,
    // Filtered views are the same list narrowed down; keep one canonical URL.
    alternates: { canonical: absoluteUrl('/places') },
    robots: one(city) || one(category) ? { index: false, follow: true } : undefined,
  };
}

/** Cards before the newsletter band (two rows of three on desktop). */
const BEFORE_NEWSLETTER = 6;

const meta: React.CSSProperties = { fontFamily: 'var(--font-meta)', fontWeight: 400 };

function CardGrid({ places }: { places: PlaceSummary[] }) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {places.map((s) => (
        <li key={s.place.id}>
          <PlaceCard place={s.place} upcomingCount={s.upcomingCount} />
        </li>
      ))}
    </ul>
  );
}

/** /places (Figma "Places" 526:10965): page header with the founding-member
 *  call to action, a city line, category chips on a cream band, then the
 *  place cards three to a row with the newsletter band after the first six.
 *  Filters are plain links (?city=&category=), so it's all server-rendered. */
export default async function PlacesPage({ searchParams }: Props) {
  const sp = await searchParams;
  const city = one(sp.city);
  const category = one(sp.category);

  // Filters are built from the unfiltered list so every option stays reachable.
  const all = await listPlaces();
  const shown = await listPlaces({ city, category });

  const cities = [...new Map(all.filter((s) => s.place.city).map((s) => [citySlug(s.place.city!), s.place.city!])).entries()].sort(
    (a, b) => a[1].localeCompare(b[1]),
  );
  const present = new Set(all.map((s) => s.place.category ?? 'other'));
  const categories = Object.keys(PLACE_CATEGORIES).filter((c) => present.has(c));

  const href = (next: { city?: string; category?: string }) => {
    const q = new URLSearchParams();
    if (next.city) q.set('city', next.city);
    if (next.category) q.set('category', next.category);
    const s = q.toString();
    return s ? `/places?${s}` : '/places';
  };

  const first = shown.slice(0, BEFORE_NEWSLETTER);
  const rest = shown.slice(BEFORE_NEWSLETTER);

  return (
    <div className="min-h-full flex flex-col" style={{ backgroundColor: 'var(--page)' }}>
      {/* The calendar's lighter #FAF9F3 page colour (globals.css), as in Figma. */}
      <span data-calendar-page hidden />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: 'Calendar', url: absoluteUrl('/calendar') },
          { name: 'Places', url: absoluteUrl('/places') },
        ])}
      />
      {shown.length > 0 && (
        <JsonLd data={linkListJsonLd(shown.map((s) => ({ name: s.place.name, path: `/places/${s.place.slug}` })))} />
      )}

      <main className="flex-1 w-full text-oxblood">
        <PageHeader title="Places" sub="Galleries, studios, museums and workshop spaces — go straight to the place">
          {/* CTA row (Figma 526:10980): blush button + a muted line. */}
          <div className="flex flex-wrap items-center gap-x-[14px] gap-y-3">
            <TrackedLink
              href="/waiting-list"
              event="home_founding_member_click"
              params={{ from: 'places_header' }}
              className="px-[18px] py-4 bg-[#E4B6D1] text-oxblood text-[16px] leading-[18px] font-normal [font-family:var(--font-meta)] transition-colors hover:bg-oxblood hover:text-[#E4B6D1]"
            >
              Join as a founding member
            </TrackedLink>
            <p style={{ ...meta, fontSize: 14, color: 'rgb(90 31 46 / 0.62)' }}>
              See who&rsquo;s going and find people to make art with.
            </p>
          </div>
        </PageHeader>

        {all.length > 0 && (
          <>
            {/* City line (Figma 526:11451): Newsreader 22, the current one
                SemiBold italic, the rest Light, between grey rules. */}
            <nav
              aria-label="Filter by city"
              className="flex gap-10 overflow-x-auto scrollbar-hide whitespace-nowrap px-6 md:px-[42px] py-6 border-y border-[#B1B1B1]"
            >
              {[['', 'All cities'] as const, ...cities].map(([slug, name]) => {
                const active = (city ?? '') === slug;
                return (
                  <Link
                    key={slug || 'all'}
                    href={href({ city: slug || undefined, category })}
                    aria-current={active ? 'page' : undefined}
                    className="flex-none hover:underline underline-offset-4"
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: 22,
                      lineHeight: '22px',
                      fontWeight: active ? 600 : 300,
                      fontStyle: active ? 'italic' : 'normal',
                    }}
                  >
                    {name}
                  </Link>
                );
              })}
            </nav>

            {/* Category chips (Figma 526:11007), styled as the calendar's filter line. */}
            <nav
              aria-label="Filter by kind of place"
              className="flex gap-[2px] overflow-x-auto scrollbar-hide px-6 md:px-[42px] py-4"
              style={{ backgroundColor: '#F2EFE4' }}
            >
              {[['', 'All'] as const, ...categories.map((c) => [c, categoryLabel(c)] as const)].map(([slug, label]) => {
                const active = (category ?? '') === slug;
                return (
                  <Link
                    key={slug || 'all'}
                    href={href({ city, category: slug || undefined })}
                    aria-current={active ? 'page' : undefined}
                    className={`flex-none whitespace-nowrap px-[14px] py-[12px] transition-colors ${active ? '' : 'hover:bg-[#E5E1D3]'}`}
                    style={{
                      ...meta,
                      fontSize: 14,
                      lineHeight: '14px',
                      backgroundColor: active ? '#5A1F2E' : '#F2EFE4',
                      color: active ? '#F2EFE4' : '#5A1F2E',
                    }}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
          </>
        )}

        {shown.length === 0 ? (
          <p
            className="px-6 md:px-[42px] py-10 md:py-[42px] text-ink/40"
            style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, fontSize: 18 }}
          >
            No places here yet — check back soon.
          </p>
        ) : (
          <div className="px-6 md:px-[42px] py-10 md:py-[42px]">
            <CardGrid places={first} />
          </div>
        )}
      </main>

      <NewsletterSignup source="places" />

      {rest.length > 0 && (
        <div className="w-full px-6 md:px-[42px] py-10 md:py-[42px]">
          <CardGrid places={rest} />
        </div>
      )}

      <SiteFooter flush />
    </div>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageShell from '@/components/seo/PageShell';
import PageHeading from '@/components/seo/PageHeading';
import Breadcrumbs from '@/components/seo/Breadcrumbs';
import EventCard from '@/components/events/EventCard';
import JsonLd from '@/components/seo/JsonLd';
import { getCurrentEvents, getEventsByCitySlug, todayISO } from '@/lib/events';
import { citySlug } from '@/lib/slug';
import { nextWeekEvents, weekendCities, weekendFor, type WeekendCity } from '@/lib/weekend';
import { itemListJsonLd } from '@/lib/jsonld';
import { OG_BASE, absoluteUrl } from '@/lib/site';
import type { ArtEvent } from '@/types';

// "Art in Lisbon this weekend" (docs/product/this-weekend.md). Same caching as
// the city page: built on first visit, refreshed at most hourly, so the
// weekend rolls over within an hour of midnight on Sunday.
export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { city: slug } = await params;
  const { city, events } = await getEventsByCitySlug(slug);
  if (!city) return { title: 'City not found' };

  const weekend = weekendFor(events, todayISO());
  const title = `Art in ${city} this weekend`;
  const description =
    weekend.count > 0
      ? `${weekend.count} art event${weekend.count === 1 ? '' : 's'} in ${city} this weekend (${weekend.label}): workshops, exhibitions, markets and more.`
      : `What's on in ${city}'s art scene this weekend (${weekend.label}) and the week after.`;
  const url = absoluteUrl(`/cities/${slug}/this-weekend`);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { ...OG_BASE, title, description, url },
  };
}

const h2Style: React.CSSProperties = {
  fontFamily: 'var(--font-serif)',
  fontWeight: 300,
  fontSize: 32,
  lineHeight: '40px',
};

const linkStyle: React.CSSProperties = {
  fontFamily: 'var(--font-serif)',
  fontWeight: 300,
  fontSize: 18,
  lineHeight: '28px',
};

// The card shows one date. "Last chance" cards show their closing day and
// "On all weekend" cards the weekend's first day still to come, so a show that
// opened in October doesn't read as an October event.
// City switcher (header and footer link to Lisbon): one chip per city with
// something on this weekend, the current one filled in oxblood.
function CityChips({ cities, current }: { cities: WeekendCity[]; current: string }) {
  if (cities.length < 2) return null;
  return (
    <nav aria-label="Other cities this weekend" className="-mt-4 mb-10">
      <ul className="flex flex-wrap gap-2">
        {cities.map((c) => {
          const isCurrent = c.slug === current;
          return (
            <li key={c.slug}>
              <Link
                href={`/cities/${c.slug}/this-weekend`}
                aria-current={isCurrent ? 'page' : undefined}
                className={`inline-flex items-baseline gap-1.5 px-[14px] py-[10px] transition-colors ${
                  isCurrent ? 'bg-[#5A1F2E] text-[#F2EFE4]' : 'bg-[#E5E1D3] text-[#5A1F2E] hover:bg-[#D9D4C2]'
                }`}
                style={{ fontFamily: 'var(--font-meta)', fontWeight: 400, fontSize: 14, lineHeight: '18px' }}
              >
                {c.name}
                <span style={{ opacity: 0.62 }}>{c.count}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Group({
  id,
  title,
  events,
  dayOf,
}: {
  id: string;
  title: string;
  events: ArtEvent[];
  dayOf?: (e: ArtEvent) => string | undefined;
}) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="mb-4" style={h2Style}>
        {title}
      </h2>
      <ul className="flex flex-col gap-4">
        {events.map((e) => (
          <li key={e.id}>
            <EventCard event={e} day={dayOf?.(e)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function CityWeekendPage({ params }: Params) {
  const { city: slug } = await params;
  const [{ city, events }, allEvents] = await Promise.all([getEventsByCitySlug(slug), getCurrentEvents()]);
  if (!city) notFound();

  const today = todayISO();
  const weekend = weekendFor(events, today);
  const firstDay = weekend.sat < today ? today : weekend.sat;
  const dayOf: Partial<Record<string, (e: ArtEvent) => string | undefined>> = {
    closing: (e) => e.endDate,
    ongoing: () => firstDay,
  };
  const cities = weekendCities(allEvents, today, citySlug, { name: city, slug });
  const nextWeek = weekend.count === 0 ? nextWeekEvents(events, weekend.sun) : [];
  const sub =
    weekend.count > 0
      ? `${weekend.label} · ${weekend.count} event${weekend.count === 1 ? '' : 's'} on`
      : `${weekend.label} · a quiet weekend`;

  return (
    <PageShell wide>
      <Breadcrumbs
        items={[
          { name: 'Calendar', href: '/calendar' },
          { name: 'Cities', href: '/cities' },
          { name: city, href: `/cities/${slug}` },
          { name: 'This weekend', href: `/cities/${slug}/this-weekend` },
        ]}
      />
      <PageHeading sub={sub}>Art in {city} this weekend</PageHeading>
      <CityChips cities={cities} current={slug} />

      <div className="flex flex-col gap-10">
        {weekend.groups.map((g) => (
          <Group key={g.key} id={`weekend-${g.key}`} title={g.title} events={g.events} dayOf={dayOf[g.key]} />
        ))}

        {weekend.count === 0 &&
          (nextWeek.length > 0 ? (
            <Group id="weekend-next-week" title="Quiet weekend. Here's what's on next week" events={nextWeek} />
          ) : (
            <p className="text-ink/60 italic" style={linkStyle}>
              Quiet weekend. Nothing is listed yet for {city}, so check back soon.
            </p>
          ))}

        <p style={linkStyle}>
          <Link href={`/cities/${slug}`} className="text-ink underline underline-offset-4 hover:text-ink/70">
            All upcoming art events in {city} →
          </Link>
        </p>
      </div>

      {weekend.count > 0 && <JsonLd data={itemListJsonLd(weekend.groups.flatMap((g) => g.events))} />}
    </PageShell>
  );
}

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Breadcrumbs from '@/components/seo/Breadcrumbs';
import CardType from '@/components/events/CardType';
import JsonLd from '@/components/seo/JsonLd';
import PageHeader from '@/components/layout/PageHeader';
import SiteFooter from '@/components/layout/SiteFooter';
import NewsletterSignup from '@/components/home/NewsletterSignup';
import TrackedLink from '@/components/analytics/TrackedLink';
import WeekendCityBar from '@/components/weekend/WeekendCityBar';
import WeekendDays from '@/components/weekend/WeekendDays';
import w from '@/components/weekend/Weekend.module.css';
import { getCurrentEvents, getEventsByCitySlug, todayISO } from '@/lib/events';
import { citySlug, eventSlug } from '@/lib/slug';
import { MONTH_NAMES } from '@/lib/calendarUtils';
import { eventsOnDay, nextWeekEvents, weekendCities, weekendFor } from '@/lib/weekend';
import { itemListJsonLd } from '@/lib/jsonld';
import { OG_BASE, absoluteUrl } from '@/lib/site';
import type { ArtEvent } from '@/types';

// "Art events this weekend in Lisbon" (Figma 551:5191,
// docs/product/this-weekend.md). Same caching as the city page: built on
// first visit, refreshed at most hourly, so the weekend rolls over within an
// hour of midnight on Sunday.
export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ city: string }> };

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** "12 Saturday" */
function dayLabel(iso: string): string {
  const t = new Date(`${iso}T00:00:00Z`);
  return `${t.getUTCDate()} ${DAY_NAMES[t.getUTCDay()]}`;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { city: slug } = await params;
  const { city, events } = await getEventsByCitySlug(slug);
  if (!city) return { title: 'City not found' };

  const weekend = weekendFor(events, todayISO());
  const title = `Art events this weekend in ${city}`;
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

function Grid({ events, from, city }: { events: ArtEvent[]; from: string; city: string }) {
  if (events.length === 0) {
    return <p className={`${w.note} pb-[42px]`}>Nothing listed for this day yet. Try the other day.</p>;
  }
  return (
    <ul className={w.grid}>
      {events.map((e, i) => (
        <li key={e.id} className="flex">
          <CardType
            event={e}
            variant="medium"
            className="w-full"
            track={{ event: 'weekend_card_click', params: { item: eventSlug(e), position: i + 1, from, city } }}
          />
        </li>
      ))}
    </ul>
  );
}

export default async function CityWeekendPage({ params }: Params) {
  const { city: slug } = await params;
  const [{ city, events }, allEvents] = await Promise.all([getEventsByCitySlug(slug), getCurrentEvents()]);
  if (!city) notFound();

  const today = todayISO();
  const weekend = weekendFor(events, today);
  const cities = weekendCities(allEvents, today, citySlug, { name: city, slug });
  // The weekend's days still to come (on a Sunday, just Sunday).
  const days = [weekend.sat, weekend.sun].filter((d) => d >= today);
  const onWeekend = weekend.groups.flatMap((g) => g.events);
  const nextWeek = weekend.count === 0 ? nextWeekEvents(events, weekend.sun) : [];
  const month = MONTH_NAMES[Number(days[0].slice(5, 7)) - 1];

  return (
    <div className="min-h-full flex flex-col" style={{ backgroundColor: 'var(--page)' }}>
      {/* The lighter cream page (Figma 551:5191), like the calendar. */}
      <span data-light-page hidden />
      <main className="flex-1 w-full text-oxblood">
        <Breadcrumbs
          items={[
            { name: 'Calendar', href: '/calendar' },
            { name: 'Cities', href: '/cities' },
            { name: city, href: `/cities/${slug}` },
            { name: 'This weekend', href: `/cities/${slug}/this-weekend` },
          ]}
          className="px-6 pt-2 md:px-[42px]"
          colors={{ trail: 'rgb(90 31 46 / 0.62)', current: '#5A1F2E' }}
          textStyle={{ fontFamily: 'var(--font-meta)', fontWeight: 400, fontSize: 14, lineHeight: '20px', columnGap: 6 }}
        />
        <PageHeader
          title={`Art events this weekend in ${city}`}
          sub={`Workshops, exhibitions and creative meetups, ${weekend.label}`}
        >
          {/* CTA row (Figma 551:5206), as on the calendar. */}
          <div className="flex flex-wrap items-center gap-x-[14px] gap-y-2">
            <TrackedLink
              href="/waiting-list"
              event="home_founding_member_click"
              params={{ from: 'weekend_header' }}
              className="cta-blush"
            >
              Join as a founding member
            </TrackedLink>
            <p className="text-[14px]" style={{ fontFamily: 'var(--font-meta)', fontWeight: 400, color: 'rgb(90 31 46 / 0.62)' }}>
              See who&apos;s going and find people to make art with.
            </p>
          </div>
        </PageHeader>

        <WeekendCityBar
          cities={cities}
          current={slug}
          total={weekend.count > 0 ? `${weekend.count} event${weekend.count === 1 ? '' : 's'} on` : 'A quiet weekend'}
        />

        {weekend.count > 0 ? (
          <WeekendDays month={`${month} ${days[0].slice(0, 4)}`} days={days.map((d) => ({ iso: d, label: dayLabel(d) }))}>
            {days.map((d) => (
              <Grid key={d} events={eventsOnDay(onWeekend, d)} from={d === weekend.sat ? 'sat' : 'sun'} city={slug} />
            ))}
          </WeekendDays>
        ) : nextWeek.length > 0 ? (
          <>
            <p className={w.note}>Quiet weekend. Here&apos;s what&apos;s on next week.</p>
            <Grid events={nextWeek} from="next-week" city={slug} />
          </>
        ) : (
          <p className={`${w.note} pb-[42px]`}>Quiet weekend. Nothing is listed yet for {city}, so check back soon.</p>
        )}
      </main>
      <NewsletterSignup source="weekend" />
      <SiteFooter flush />
      {onWeekend.length > 0 && <JsonLd data={itemListJsonLd(onWeekend)} />}
    </div>
  );
}

import { notFound } from 'next/navigation';
import EventCard from '@/components/events/EventCard';
import NewsletterSignup from '@/components/home/NewsletterSignup';
import SiteFooter from '@/components/layout/SiteFooter';
import JsonLd from '@/components/seo/JsonLd';
import WorkshopsMonthNav from '@/components/workshops/WorkshopsMonthNav';
import { monthRange } from '@/lib/calendarFacets';
import { getEventsByType, todayISO } from '@/lib/events';
import { itemListJsonLd } from '@/lib/jsonld';
import { REGION } from '@/lib/site';
import type { ArtEvent } from '@/types';

const monthLabel = (key: string) =>
  new Date(Number(key.slice(0, 4)), Number(key.slice(5)) - 1, 1).toLocaleString('en-GB', { month: 'long', year: 'numeric' });

export const WORKSHOPS_DESCRIPTION = `Life drawing, printmaking, ceramics and painting classes across ${REGION}, from a single afternoon to a few weeks. Find your next one.`;

/** /workshops (Figma "Workshops" 481:4662; scrolled: 482:4987). A heading row
 *  with a description and a link down to the newsletter, a month strip that
 *  sticks under the header, the workshops as calendar cards three to a row,
 *  then the newsletter band. Server-rendered; only the strip is client-side. */
export default async function WorkshopsPage() {
  const all = await getEventsByType('workshop');
  // No upcoming workshops → no page (it reappears automatically).
  if (all.length === 0) notFound();

  // Each card is listed under its start month, or this month if it's already
  // running (a course that began last month).
  const today = todayISO();
  const events = all
    .map((event) => ({ event, day: event.date < today ? today : event.date }))
    .sort((a, b) => a.day.localeCompare(b.day));

  const [y, m] = today.split('-').map(Number);
  const months = monthRange(y, m - 1);
  const byMonth = new Map<string, ArtEvent[]>();
  for (const { event, day } of events) {
    const key = day.slice(0, 7);
    byMonth.set(key, [...(byMonth.get(key) ?? []), event]);
  }
  // Workshops over a year ahead are still listed, after the strip's months.
  const enabled = months.filter((k) => byMonth.has(k));

  return (
    <div className="min-h-full flex flex-col" style={{ backgroundColor: 'var(--page)' }}>
      <main className="flex-1 w-full text-oxblood">
        {/* Heading row: title left, description + newsletter link right. */}
        <header className="px-6 md:px-[42px] pt-6 md:pt-[30px] pb-10 md:pb-[50px] flex flex-col gap-6 lg:flex-row lg:justify-between lg:items-start">
          {/* Figma: Newsreader Light 52/52 (24/32 description, 32/32 link);
              a step smaller on phones. */}
          <h1
            className="text-[40px] leading-[44px] md:text-[52px] md:leading-[52px]"
            style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, letterSpacing: '-0.02em' }}
          >
            Workshops
          </h1>
          <div className="flex flex-col gap-6 lg:w-[497px] lg:mt-[2px]">
            <p
              className="text-[20px] leading-[28px] md:text-[24px] md:leading-[32px]"
              style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, letterSpacing: '-0.01em' }}
            >
              {WORKSHOPS_DESCRIPTION}
            </p>
            <a
              href="#sign-up"
              className="self-start underline decoration-from-font transition-opacity hover:opacity-60 text-[24px] leading-[28px] md:text-[32px] md:leading-[32px]"
              style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, letterSpacing: '-0.02em' }}
            >
              Sign up to monthly list of workshops
            </a>
          </div>
        </header>

        <WorkshopsMonthNav months={months} enabled={enabled} />

        {/* Cards, three to a row on desktop (Figma 481:4693). Each month
            starts a new row, so the strip can follow the month in view; its
            anchor is offset by the header + strip (64/102 + 84) and some air. */}
        <div className="px-6 md:px-[42px] pt-6 md:pt-[42px] pb-16 md:pb-[90px] flex flex-col gap-4">
          {[...byMonth].map(([key, list]) => (
            <section key={key} id={`month-${key}`} aria-labelledby={`month-${key}-title`} className="scroll-mt-[164px] md:scroll-mt-[202px]">
              <h2 id={`month-${key}-title`} className="sr-only">
                {monthLabel(key)}
              </h2>
              <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {list.map((event) => (
                  <li key={event.id}>
                    <EventCard event={event} variant="calendar" />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>
      <div id="sign-up" className="scroll-mt-16 md:scroll-mt-[102px]">
        <NewsletterSignup source="workshops" />
      </div>
      <SiteFooter flush />
      <JsonLd data={itemListJsonLd(all)} />
    </div>
  );
}

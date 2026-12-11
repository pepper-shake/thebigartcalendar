import type { Metadata } from 'next';
import { getPublishedEvents } from '@/lib/events';
import { parseMediumParam } from '@/lib/medium';
import CalendarClient from '@/components/calendar/CalendarClient';
import SiteFooter from '@/components/layout/SiteFooter';
import PageHeader from '@/components/layout/PageHeader';
import TrackedLink from '@/components/analytics/TrackedLink';
import NewsletterSignup from '@/components/home/NewsletterSignup';
import { OG_BASE, REGION, SITE_NAME, absoluteUrl } from '@/lib/site';

// Re-rendered at most hourly; the DB reads come from the shared data cache
// (src/db/queries.ts), so the daily scrape and curation edits appear within the
// hour without a redeploy.
export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: `Art events calendar — ${SITE_NAME}` },
  description: `Every upcoming art event in ${REGION}, day by day: exhibitions, openings, workshops, art fairs, talks and performances. Pick a date and see what's on.`,
  alternates: { canonical: absoluteUrl('/calendar') },
  openGraph: { ...OG_BASE, url: absoluteUrl('/calendar') },
};

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ date?: string | string[]; medium?: string | string[] }> }) {
  // Place-linked (like the SEO routes) so cards can use a place's pinned colour.
  const [events, { date, medium }] = await Promise.all([getPublishedEvents(), searchParams]);
  // ?date=YYYY-MM-DD (homepage day links) opens on that day; anything else is ignored.
  const initialDate = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined;
  return (
    <>
      {/* Marks the page for the lighter --page colour (globals.css). */}
      <span data-calendar-page hidden />
      <CalendarClient
        events={events}
        header={
          <PageHeader title={`Art events across ${REGION}`} sub="Workshops, exhibitions and creative meetups, day by day">
            {/* CTA row (Figma 503:6792): blush button → waiting list, 14px to a muted Geist 14 line. */}
            <div className="flex flex-wrap items-center gap-x-[14px] gap-y-2">
              <TrackedLink
                href="/waiting-list"
                event="home_founding_member_click"
                params={{ from: 'calendar_header' }}
                className="cta-blush"
              >
                Join as a founding member
              </TrackedLink>
              <p className="text-[14px]" style={{ fontFamily: 'var(--font-meta)', fontWeight: 400, color: 'rgb(90 31 46 / 0.62)' }}>
                See who&apos;s going and find people to make art with.
              </p>
            </div>
          </PageHeader>
        }
        footer={
          <>
            <NewsletterSignup source="calendar" />
            <SiteFooter flush />
          </>
        }
        initialDate={initialDate}
        // ?medium=ceramics,printmaking (homepage tiles) starts with those chips on.
        initialMediums={parseMediumParam(medium)}
      />
    </>
  );
}

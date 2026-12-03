import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageShell from '@/components/seo/PageShell';
import Breadcrumbs from '@/components/seo/Breadcrumbs';
import EventDetail from '@/components/seo/EventDetail';
import { Band, EventRow, PAGE_INNER } from '@/components/layout/Band';
import JsonLd from '@/components/seo/JsonLd';
import { getEventBySlug, getCurrentEvents, eventPageTitle } from '@/lib/events';
import { eventJsonLd } from '@/lib/jsonld';
import { typeMeta } from '@/lib/eventTypes';
import { OG_BASE, absoluteUrl, REGION } from '@/lib/site';
import { formatDateRange } from '@/lib/format';

export const revalidate = 3600;

// Without generateStaticParams a dynamic segment renders on every request,
// whatever `revalidate` says. An empty list builds no pages up front but lets
// each event page be cached (ISR) on its first visit and served from cache after.
export function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) return { title: 'Event not found' };

  const description = event.description
    ? event.description.replace(/\s+/g, ' ').trim().slice(0, 155)
    : `${typeMeta(event.type).label} in ${event.city || REGION} — ${formatDateRange(event)}.`;
  const url = absoluteUrl(`/events/${slug}`);
  // No " — The Big Art Calendar" suffix: the name + city + date already run
  // long, and Google shows the site name separately.
  const title = await eventPageTitle(event);

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    // og:type stays 'website': Open Graph has no "event" type (Facebook
    // dropped it), and Google reads the event from the JSON-LD instead.
    openGraph: {
      ...OG_BASE,
      title,
      description,
      url,
      ...(event.image ? { images: [{ url: event.image }] } : {}),
    },
  };
}

export default async function EventPage({ params }: Params) {
  const { slug } = await params;
  const event = await getEventBySlug(slug);
  if (!event) notFound();

  const meta = typeMeta(event.type);

  // Other upcoming events in the same city, for the "More events in …" band
  // (Figma 421:4930 shows one row of three).
  const related = event.city
    ? (await getCurrentEvents())
        .filter((e) => e.id !== event.id && e.city === event.city)
        .slice(0, 3)
    : [];

  // Figma "Event page" (421:4920), laid out like the place page: breadcrumb
  // 42px under the header, the cream event panel 16px below it, then the
  // "More events in …" band (cream, oxblood heading, the calendar's sand cards),
  // then the newsletter band above the footer.
  return (
    <PageShell size="bleed" newsletter="event">
      <div className={`${PAGE_INNER} pt-8 lg:pt-[48px] pb-4`}>
        <Breadcrumbs
          items={[
            { name: 'Calendar', href: '/calendar' },
            { name: meta.plural, href: `/${meta.slug}` },
            { name: event.title, href: `/events/${slug}` },
          ]}
          colors={{ trail: '#909090', current: '#5A1F2E' }}
          className="mb-6 lg:mb-[22px]"
        />
        <EventDetail event={event} />
      </div>

      {related.length > 0 && (
        <Band title={`More events in ${event.city}`} bg="var(--page)" fg="#5A1F2E">
          <EventRow events={related} />
        </Band>
      )}

      <JsonLd data={eventJsonLd(event)} />
    </PageShell>
  );
}

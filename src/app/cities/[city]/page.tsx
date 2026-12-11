import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PageShell from '@/components/seo/PageShell';
import PageHeading from '@/components/seo/PageHeading';
import Breadcrumbs from '@/components/seo/Breadcrumbs';
import EventList from '@/components/seo/EventList';
import JsonLd from '@/components/seo/JsonLd';
import { getEventsByCitySlug } from '@/lib/events';
import { itemListJsonLd } from '@/lib/jsonld';
import { OG_BASE, absoluteUrl, SITE_NAME } from '@/lib/site';

export const revalidate = 3600;

// Without generateStaticParams a dynamic segment renders on every request,
// whatever `revalidate` says. An empty list builds no pages up front but lets
// each city page be cached (ISR) on its first visit and served from cache after.
export function generateStaticParams() {
  return [];
}

type Params = { params: Promise<{ city: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { city: slug } = await params;
  const { city, events } = await getEventsByCitySlug(slug);
  if (!city) return { title: 'City not found' };

  const title = `Art events in ${city}`;
  const description = `${events.length} upcoming art event${
    events.length === 1 ? '' : 's'
  } in ${city} — exhibitions, fairs, workshops, and more on ${SITE_NAME}.`;
  const url = absoluteUrl(`/cities/${slug}`);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { ...OG_BASE, title, description, url },
  };
}

export default async function CityPage({ params }: Params) {
  const { city: slug } = await params;
  const { city, events } = await getEventsByCitySlug(slug);
  if (!city) notFound();

  return (
    <PageShell wide>
      <Breadcrumbs
        items={[
          { name: 'Calendar', href: '/calendar' },
          { name: 'Cities', href: '/cities' },
          { name: city, href: `/cities/${slug}` },
        ]}
      />
      <PageHeading sub={`Upcoming art events in ${city}.`}>Art events in {city}</PageHeading>
      <p className="-mt-6 mb-10" style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, fontSize: 18, lineHeight: '28px' }}>
        <Link href={`/cities/${slug}/this-weekend`} className="text-ink underline underline-offset-4 hover:text-ink/70">
          What&apos;s on this weekend →
        </Link>
      </p>
      <EventList events={events} />
      {events.length > 0 && <JsonLd data={itemListJsonLd(events)} />}
    </PageShell>
  );
}

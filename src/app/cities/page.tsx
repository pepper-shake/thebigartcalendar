import type { Metadata } from 'next';
import Link from 'next/link';
import PageShell from '@/components/seo/PageShell';
import PageHeading from '@/components/seo/PageHeading';
import Breadcrumbs from '@/components/seo/Breadcrumbs';
import JsonLd from '@/components/seo/JsonLd';
import { linkListJsonLd } from '@/lib/jsonld';
import { listCities } from '@/lib/events';
import { absoluteUrl, REGION, REGION_ADJECTIVE, SITE_NAME } from '@/lib/site';

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'Art events by city',
  description: `Browse art events across ${REGION_ADJECTIVE} cities on ${SITE_NAME} — exhibitions, fairs, workshops, performances, and auctions near you.`,
  alternates: { canonical: absoluteUrl('/cities') },
};

export default async function CitiesPage() {
  const cities = await listCities();

  return (
    <PageShell wide>
      {cities.length > 0 && (
        <JsonLd data={linkListJsonLd(cities.map((c) => ({ name: c.name, path: `/cities/${c.slug}` })))} />
      )}
      <Breadcrumbs
        items={[
          { name: 'Calendar', href: '/calendar' },
          { name: 'Cities', href: '/cities' },
        ]}
      />
      <PageHeading sub={`Find art events in cities across ${REGION}.`}>Browse by city</PageHeading>

      {cities.length === 0 ? (
        <p
          className="text-ink/40"
          style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, fontSize: 18 }}
        >
          No cities with upcoming events yet — check back soon.
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {cities.map((c) => (
            <li key={c.slug}>
              <Link
                href={`/cities/${c.slug}`}
                className="flex items-baseline justify-between gap-2 bg-ink/5 px-4 py-3 hover:bg-ink/10 transition-colors"
              >
                <span
                  className="text-ink"
                  style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, fontSize: 18 }}
                >
                  {c.name}
                </span>
                <span
                  className="text-ink/40"
                  style={{ fontFamily: 'var(--font-serif)', fontSize: 14 }}
                >
                  {c.count}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </PageShell>
  );
}

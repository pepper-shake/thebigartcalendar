import type { Metadata } from 'next';
import WorkshopsPage from '@/components/workshops/WorkshopsPage';
import { requireTypeBySlug } from '@/lib/eventTypes';
import { OG_BASE, absoluteUrl, REGION, SITE_NAME } from '@/lib/site';

export const revalidate = 3600;

const meta = requireTypeBySlug('workshops');

export const metadata: Metadata = {
  title: `${meta.plural} in ${REGION}`,
  description: `${meta.blurb} Browse upcoming ${meta.plural.toLowerCase()} on ${SITE_NAME}.`,
  alternates: { canonical: absoluteUrl(`/${meta.slug}`) },
  openGraph: {
    ...OG_BASE,
    title: `${meta.plural} in ${REGION}`,
    description: meta.blurb,
    url: absoluteUrl(`/${meta.slug}`),
  },
};

// Its own design (Figma "Workshops" 481:4662); the other type hubs share TypeLandingPage.
export default function Page() {
  return <WorkshopsPage />;
}

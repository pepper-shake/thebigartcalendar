import type { Metadata } from 'next';
import Image from 'next/image';
import { getCurrentEvents, listActiveTypes, todayISO } from '@/lib/events';
import { selectEditorChoice } from '@/lib/editorPicks';
import { nextEventDays } from '@/lib/nextEventDays';
import { itemListJsonLd } from '@/lib/jsonld';
import EditorChoice from '@/components/home/EditorChoice';
import NewsletterSignup from '@/components/home/NewsletterSignup';
import NextDays from '@/components/home/NextDays';
import s from '@/components/home/Home.module.css';
import JsonLd from '@/components/seo/JsonLd';
import SiteFooter from '@/components/layout/SiteFooter';
import { OG_BASE, REGION, SITE_NAME, SITE_DESCRIPTION, SITE_TAGLINE, absoluteUrl } from '@/lib/site';

// Regenerated at most every 10 minutes instead of on every visit: the homepage
// gets the most traffic, and per-request DB reads are what eat Neon's compute
// allowance. New scrapes and curation edits still show up within 10 minutes.
export const revalidate = 600;

export const metadata: Metadata = {
  title: { absolute: `${SITE_NAME} — ${SITE_TAGLINE}` },
  description: SITE_DESCRIPTION,
  alternates: { canonical: absoluteUrl('/') },
  openGraph: { ...OG_BASE, url: absoluteUrl('/') },
};

export default async function HomePage() {
  const today = todayISO();
  const [current, activeTypes] = await Promise.all([getCurrentEvents(), listActiveTypes()]);
  const { events, curated } = selectEditorChoice(current, today);
  const nextDays = nextEventDays(current, today);

  return (
    <div className={`${s.home} min-h-full flex flex-col`} style={{ backgroundColor: 'var(--page)' }}>
      <main className="flex-1">
        {/* Figma "Home page" 387:2803: a full-bleed photo with the wordmark.
            The fixed SiteHeader lies over its top. The wordmark is a <p>; the
            h1 is a visually hidden description of the site, so search engines
            read what the page is about rather than just the name. */}
        <section className={s.hero}>
          <Image
            src="/home/hero.jpg"
            alt="Brushes, paint tubes and a half-finished abstract painting on a table covered in newspaper"
            fill
            sizes="100vw"
            preload
          />
          <h1 className="sr-only">Art events, workshops and exhibitions across {REGION}</h1>
          <p className={`${s.wordmark} lowercase`} aria-hidden="true">
            the big
            <br />
            art calendar.
          </p>
          <p className={s.heroTagline}>
            We promote art and culture by sharing inspiring upcoming creative workshops. Join!
          </p>
        </section>

        <NextDays days={nextDays} today={today} />

        <EditorChoice events={events} curated={curated} month={Number(today.slice(5, 7))} activeTypes={activeTypes} />

        <NewsletterSignup />
      </main>
      <SiteFooter flush />
      {events.length > 0 && <JsonLd data={itemListJsonLd(events)} />}
    </div>
  );
}

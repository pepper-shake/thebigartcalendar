import type { Metadata } from 'next';
import { getCurrentEvents, listActiveTypes, todayISO } from '@/lib/events';
import { selectEditorChoice } from '@/lib/editorPicks';
import { homeTileCounts } from '@/lib/homeTiles';
import { listPlaces } from '@/lib/places';
import { itemListJsonLd } from '@/lib/jsonld';
import EditorChoice from '@/components/home/EditorChoice';
import HomeHero from '@/components/home/HomeHero';
import HomeTiles from '@/components/home/HomeTiles';
import WeekendBand from '@/components/home/WeekendBand';
import { getWeekendSummary } from '@/lib/weekendSummary';
import NewsletterSignup from '@/components/home/NewsletterSignup';
import s from '@/components/home/Home.module.css';
import JsonLd from '@/components/seo/JsonLd';
import SiteFooter from '@/components/layout/SiteFooter';
import { OG_BASE, SITE_NAME, SITE_DESCRIPTION, SITE_TAGLINE, absoluteUrl } from '@/lib/site';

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
  const [current, activeTypes, shops, weekend] = await Promise.all([
    getCurrentEvents(),
    listActiveTypes(),
    listPlaces({ category: 'shop' }),
    getWeekendSummary(),
  ]);
  const { events, curated } = selectEditorChoice(current, today);
  // The ItemList lists the cards in the band that's shown: every city's
  // weekend cards, or Editor's choice.
  const listed = weekend.top ? weekend.cities.flatMap((c) => weekend.cards[c.slug] ?? []) : events;
  const counts = homeTileCounts(current, shops.length);

  return (
    <div className={`${s.home} ${s.homePage} min-h-full flex flex-col`}>
      <main className="flex-1">
        <HomeHero workshops={counts.allWorkshops} />

        {/* "Art events this weekend" (Figma 523:9895) when anything is on;
            Editor's choice / Coming up on a quiet weekend. */}
        {weekend.top ? (
          <WeekendBand weekend={weekend} />
        ) : (
          <EditorChoice events={events} curated={curated} month={Number(today.slice(5, 7))} activeTypes={activeTypes} />
        )}

        <HomeTiles counts={counts} />

        {/* Back since 2026-12-11: without it the newsletter only showed on low-traffic pages. */}
        <NewsletterSignup source="home" />
      </main>
      <SiteFooter flush />
      {listed.length > 0 && <JsonLd data={itemListJsonLd(listed)} />}
    </div>
  );
}

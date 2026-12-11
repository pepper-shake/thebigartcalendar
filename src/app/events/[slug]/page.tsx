import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import PageShell from '@/components/seo/PageShell';
import Breadcrumbs from '@/components/seo/Breadcrumbs';
import EventDetail from '@/components/seo/EventDetail';
import { Band, PAGE_INNER } from '@/components/layout/Band';
import CardType from '@/components/events/CardType';
import { mediumOf } from '@/lib/medium';
import { citySlug, eventSlug } from '@/lib/slug';
import type { ArtEvent } from '@/types';
import JsonLd from '@/components/seo/JsonLd';
import { getEventBySlug, getCurrentEvents, eventPageTitle } from '@/lib/events';
import { eventJsonLd } from '@/lib/jsonld';
import { typeMeta } from '@/lib/eventTypes';
import { OG_BASE, absoluteUrl, REGION } from '@/lib/site';
import { formatDateRange } from '@/lib/format';
import { getStory } from '@/db/queries';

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

  // An editorial story (docs/product/event-stories.md) makes the better
  // search snippet; else the organiser's text.
  const text = (await getStory(event))?.body ?? event.description;
  const description = text
    ? snippet(text)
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
  const related = moreLikeThis(event, await getCurrentEvents());
  const story = await getStory(event);

  // Figma "Event — Upcoming · logged out" (516:8586), on the lighter cream
  // #FAF9F3: a breadcrumb trail (Calendar / type / city) 8px under the
  // header, the cream event panel, the "Why it's worth going" band when the
  // event has a story, then "More like this" with four small cards, then the
  // footer.
  return (
    <PageShell size="bleed" newsletter="event">
      <span data-light-page hidden />
      <div className={`${PAGE_INNER} pt-2 flex flex-col gap-[26px]`}>
        <Breadcrumbs
          items={[
            { name: 'Calendar', href: '/calendar' },
            { name: meta.plural, href: `/${meta.slug}` },
            ...(event.city ? [{ name: event.city, href: `/cities/${citySlug(event.city)}` }] : []),
          ]}
          lastIsCurrent={false}
          colors={{ trail: 'rgb(90 31 46 / 0.62)', current: '#5A1F2E' }}
          textStyle={{ fontFamily: 'var(--font-meta)', fontWeight: 400, fontSize: 14, lineHeight: '20px', columnGap: 6 }}
          className="py-2"
        />
        <EventDetail event={event} />
      </div>

      {/* Figma "Point of view" 551:3990: a full-width cream band, 42px under
          the panel — "Why it's worth going" left, the editorial story
          (docs/product/event-stories.md) right, Geist 300 24/32. */}
      {story && (
        <div className="mt-[42px]">
          <Band title="Why it’s worth going" bg="#F2EFE4" fg="#5A1F2E" split>
            <div
              className="flex flex-col gap-4 text-[20px] leading-[28px] lg:text-[24px] lg:leading-[32px]"
              style={{ color: '#5A1F2E', fontFamily: 'var(--font-meta)', fontWeight: 300, letterSpacing: '-0.01em' }}
            >
              <p>{story.body}</p>
              <p>
                <em>For you if</em> {story.forYouIf}
              </p>
            </div>
          </Band>
        </div>
      )}

      <div className={`${PAGE_INNER} mt-[42px] pb-16 lg:pb-[120px]`}>
        {related.length > 0 && (
          <section aria-labelledby="more-like-this" className="flex flex-col gap-5" style={{ color: '#5A1F2E' }}>
            {/* Figma 516:8752: Newsreader 400, 36/42. */}
            <h2
              id="more-like-this"
              className="text-[28px] leading-[34px] lg:text-[36px] lg:leading-[42px]"
              style={{ fontFamily: 'var(--font-serif)', fontWeight: 400 }}
            >
              More like this
            </h2>
            <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-[38px]">
              {related.map((e, i) => (
                <CardType
                  key={e.id}
                  event={e}
                  track={{ event: 'more_like_this_click', params: { item: eventSlug(e), position: i + 1 } }}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <JsonLd data={eventJsonLd(event)} />
    </PageShell>
  );
}

/** Up to four other upcoming events for "More like this": events in the same
 *  city first (else anywhere), ranked by shared medium, then type, then date.
 *  One date per title, so a recurring workshop doesn't fill the row. */
function moreLikeThis(event: ArtEvent, current: ArtEvent[]): ArtEvent[] {
  const medium = mediumOf(event);
  const score = (e: ArtEvent) =>
    (e.city === event.city ? 4 : 0) + (medium && mediumOf(e) === medium ? 2 : 0) + (e.type === event.type ? 1 : 0);
  const seen = new Set([event.title.toLowerCase()]);
  const out: ArtEvent[] = [];
  for (const e of current
    .filter((e) => e.id !== event.id)
    .map((e) => ({ e, score: score(e) }))
    .sort((a, b) => b.score - a.score || a.e.date.localeCompare(b.e.date))) {
    const key = e.e.title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e.e);
    if (out.length === 4) break;
  }
  return out;
}

/** Text cut to ~155 characters at a word boundary for the meta description. */
function snippet(text: string): string {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= 155) return t;
  return t.slice(0, 154).replace(/\s+\S*$/, '') + '…';
}

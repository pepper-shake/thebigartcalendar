import Image from 'next/image';
import Link from 'next/link';
import ScrollScene from '@/components/blog/ScrollScene';
import { guideSerif } from '@/components/blog/fonts';
import { EventImage } from '@/components/events/EventImage';
import type { BlogPost } from '@/lib/blogPosts';
import { absoluteUrl } from '@/lib/site';
import IntroVideo from './IntroVideo';
import WorkshopMap from './WorkshopMap';
import {
  WORKSHOPS,
  googleCalendarUrl,
  icsPath,
  sessionLabel,
  workshopAnchor,
  workshopNumber,
  type Workshop,
} from './workshops';
import s from './ChristmasWorkshops.module.css';

const A = '/blog/christmas-workshops-lisbon';

/** Image fallback ladders, keyed by event slug (from the page's event lookup). */
export type EventImages = Record<string, string[]>;

// "10 Christmas workshops in Lisbon" (Figma "Blog wireframe" 3:55): the hero
// photo pins while the intro slides over it, then the list at a glance, ten
// alternating stories (event photo zooms out as it scrolls in), and a map.
export default function ChristmasWorkshops({ post, images }: { post: BlogPost; images: EventImages }) {
  const date = new Date(`${post.publishedAt}T12:00:00Z`);
  return (
    <article className={`${guideSerif.variable} ${s.page}`}>
      {/* 01 Hero: pinned, with one screen of hold for the intro to cover it. */}
      <ScrollScene
        mode="pin"
        length={1.5}
        hold={1}
        className={s.heroScene}
        stageClassName={s.hero}
        label="Introduction"
      >
        <Image
          src={`${A}/hero.jpg`}
          alt="A box of handwritten letters to Santa under a Christmas tree"
          fill
          priority
          sizes="100vw"
          className={s.heroPhoto}
        />
        <div className={s.heroVeil} aria-hidden />
        <div className={s.heroText}>
          <p className={s.heroKicker}>{post.kicker}</p>
          <h1 className={s.heroTitle}>{post.title}</h1>
        </div>
        <p className={s.scrollHint} aria-hidden>
          Scroll ↓
        </p>
      </ScrollScene>

      {/* 02 Intro: covers the hero. */}
      <ScrollScene mode="view" cover stageClassName={s.intro} label="About this list">
        <div className={s.introPhoto}>
          <IntroVideo src={`${A}/intro.mp4`} poster={`${A}/intro-poster.jpg`} />
        </div>
        <div className={s.introCopy}>
          <p className={s.introKicker}>Winter 2026</p>
          <p className={s.introHeading}>
            Forget the gift-shop queues. This December, make something with your hands instead.
          </p>
          <p className={s.introBody}>
            A wreath for the door, ornaments for the tree, a mug off the wheel, a hand-dipped candle, a letter on a real
            typewriter. Here are 10 Christmas workshops in Lisbon between 12 and 20 December, most of them beginner-friendly and finished in
            an afternoon. Each one has its date, price and a link to book on the calendar.
          </p>
          <p className={s.byline}>
            By The Big Art Calendar · 6 min read · Updated{' '}
            <time dateTime={post.publishedAt}>
              {date.toLocaleDateString('en-GB', { month: 'short', year: 'numeric', timeZone: 'UTC' })}
            </time>
          </p>
        </div>
      </ScrollScene>

      {/* 03 The ten at a glance: jump links. */}
      <section className={s.glance} aria-labelledby="glance">
        <h2 id="glance" className={s.glanceTitle}>
          The ten at a glance
        </h2>
        <ol className={s.glanceList}>
          {WORKSHOPS.map((w, i) => (
            <li key={w.title}>
              <a href={`#${workshopAnchor(i)}`} className={s.glanceRow}>
                <span className={s.glanceNumber}>{workshopNumber(i)}</span>
                <span className={s.glanceName}>{w.shortTitle}</span>
                <span className={s.glanceType}>{w.type}</span>
              </a>
            </li>
          ))}
        </ol>
      </section>

      {/* 04 Stories: image left / right alternating. */}
      <div className={s.stories}>
        {WORKSHOPS.map((w, i) => (
          <Story key={w.title} w={w} i={i} images={images} />
        ))}
      </div>

      {/* 05 Map of all ten. */}
      <section className={s.mapSection} aria-labelledby="map">
        <h2 id="map" className={s.mapTitle}>
          All ten on one map
        </h2>
        <p className={s.mapLead}>Numbered pins match the list. Tap a pin to jump to the workshop.</p>
        <WorkshopMap />
      </section>
    </article>
  );
}

function Story({ w, i, images }: { w: Workshop; i: number; images: EventImages }) {
  const first = w.sessions[0];
  const eventPath = `/events/${first.slug}`;
  return (
    <section id={workshopAnchor(i)} className={`${s.story} ${i % 2 ? s.storyRight : ''}`} aria-labelledby={`${workshopAnchor(i)}-t`}>
      <div className={s.storyPhoto}>
        <EventImage candidates={images[first.slug] ?? []} alt={w.title} loading="lazy" />
      </div>
      <div className={s.details}>
        <p className={s.number} aria-hidden>
          {workshopNumber(i)}
        </p>
        <p className={s.chip}>{w.type}</p>
        <h2 id={`${workshopAnchor(i)}-t`} className={s.storyTitle}>
          {w.title}
        </h2>
        <dl className={s.meta}>
          <div>
            <dt aria-label="Where">◎</dt>
            <dd>{w.venueLine}</dd>
          </div>
          <div>
            <dt aria-label="When">◷</dt>
            <dd>{w.dates}</dd>
          </div>
          <div>
            <dt aria-label="Price">€</dt>
            <dd>{w.price}</dd>
          </div>
        </dl>
        <p className={s.body}>{w.body}</p>
        <div className={s.actions}>
          <Link href={eventPath} className={s.primary}>
            See on the calendar ↗
          </Link>
          <AddToCalendar w={w} />
        </div>
      </div>
    </section>
  );
}

/**
 * "Add to my calendar": a disclosure (no JS, server-rendered) listing each
 * session with two ways to add it: the .ics file (Apple Calendar, Outlook;
 * iPhones open "Add to Calendar") and a prefilled Google Calendar link
 * (Android and Google users).
 */
function AddToCalendar({ w }: { w: Workshop }) {
  const many = w.sessions.length > 1;
  return (
    <details className={s.calendar}>
      <summary className={s.secondary}>Add to my calendar</summary>
      <div className={s.calendarPanel}>
        {many && <p className={s.calendarHint}>Pick a session:</p>}
        <ul>
          {w.sessions.map((session) => {
            const eventUrl = absoluteUrl(`/events/${session.slug}`);
            return (
              <li key={session.slug}>
                {many && <p className={s.calendarSession}>{sessionLabel(session)}</p>}
                <div className={s.calendarLinks}>
                  <a href={icsPath(session)}>Apple / Outlook</a>
                  <a href={googleCalendarUrl(w, session, eventUrl)} target="_blank" rel="noopener">
                    Google Calendar ↗
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </details>
  );
}

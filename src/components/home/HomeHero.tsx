import Image from 'next/image';
import TrackedLink from '@/components/analytics/TrackedLink';
import type { HeroBadge } from '@/lib/heroBadges';
import { REGION } from '@/lib/site';
import s from './Home.module.css';

type Card = {
  id: string;
  href: string;
  image: string;
  title: string;
  text: string;
  cta: string;
  badge: HeroBadge | null;
};

/** Month / number / day badge in a card's top-left corner (Figma "Date"
 *  438:2896), the same shape as the event cards' date badge. */
function Badge({ badge }: { badge: HeroBadge }) {
  return (
    <span className={s.heroBadge} aria-hidden>
      <span className={s.heroBadgeMonth}>{badge.month}</span>
      <span className={s.heroBadgeDay}>{badge.day}</span>
      <span className={s.heroBadgeSub}>{badge.sub}</span>
    </span>
  );
}

/** Homepage hero (Figma "Home page" 387:2803 → 441:2979): the headline as the
 *  page's h1 (led by a visually hidden description of the site, so search
 *  engines read what the page is about), "Start exploring →" to the calendar, then three ways in — this
 *  weekend's classes, workshops and places. Badges are live dates. */
export default function HomeHero({ weekend, workshop }: { weekend: HeroBadge; workshop: HeroBadge | null }) {
  const cards: Card[] = [
    {
      id: 'weekend',
      href: `/calendar?date=${weekend.date}`,
      image: '/home/card-weekend.png',
      title: 'This weekend art classes',
      text: 'Painting, drawing and ceramics classes you can still join this weekend',
      cta: 'Book a class',
      badge: weekend,
    },
    {
      id: 'workshops',
      href: '/workshops',
      image: '/home/card-workshops.png',
      title: 'Learn\nby making', // two lines, as in Figma
      text: 'Bookbinding, printmaking, sketching and more. Short courses and workshops with local artists',
      cta: 'Find a workshop',
      badge: workshop,
    },
    {
      id: 'places',
      href: '/places',
      image: '/home/card-places.png',
      title: 'Places to know in Portugal',
      text: 'Galleries, studios and creative spaces worth a visit in Lisbon, Porto and beyond',
      cta: 'Explore places',
      badge: null,
    },
  ];

  return (
    <section className={s.hero}>
      <h1 className={s.heroTitle}>
        <span className="sr-only">Art events, workshops and exhibitions across {REGION}: </span>
        <span className={s.heroLine}>Good things happen</span>{' '}
        <span className={s.heroLine}>
          when you <em>make art</em>
        </span>
      </h1>

      <TrackedLink href="/calendar" event="full_calendar_click" params={{ from: 'home_hero' }} className={s.heroCta}>
        Start exploring
        <Image src="/home/arrow.svg" alt="" width={22} height={22} />
      </TrackedLink>

      <div className={s.heroCards}>
        {cards.map((c, i) => (
          <TrackedLink
            key={c.id}
            href={c.href}
            event="home_hero_card_click"
            params={{ card: c.id, position: i + 1 }}
            className={s.heroCard}
          >
            <Image
              src={c.image}
              alt=""
              fill
              loading="eager" // above the fold; the first card is the page's LCP
              sizes="(min-width: 1024px) 370px, (min-width: 640px) 33vw, 78vw"
              className={s.heroCardImg}
            />
            {c.badge && <Badge badge={c.badge} />}
            <div className={s.heroCardText}>
              <h2 className={s.heroCardTitle}>{c.title}</h2>
              <p className={s.heroCardLead}>{c.text}</p>
            </div>
            <span className={s.heroCardCta}>{c.cta}</span>
          </TrackedLink>
        ))}
      </div>
    </section>
  );
}

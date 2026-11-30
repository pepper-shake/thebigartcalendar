import Image from 'next/image';
import TrackedLink from '@/components/analytics/TrackedLink';
import type { HomeTileCounts } from '@/lib/homeTiles';
import { REGION } from '@/lib/site';
import s from './Home.module.css';

type Tile = {
  id: string;
  href: string;
  image: string;
  title: string;
  text: string;
  cta: string;
  count: number;
  /** Spoken meaning of the bare number in the pink chip: [one, many]. */
  countLabel: [string, string];
};

/** Homepage hero (Figma "Home page" 450:3312, phones 462:4457): "Art events
 *  across <REGION>", the headline as the page's h1 with a plaster bust between
 *  "creative" and "discovery", an intro paragraph, then three tiles — workshops,
 *  drawing, fairs & shops — each with a live count and a call to action. */
export default function HomeHero({ counts }: { counts: HomeTileCounts }) {
  const tiles: Tile[] = [
    {
      id: 'workshops',
      href: '/workshops',
      image: '/home/tile-workshops.png',
      title: 'Workshops',
      text: 'Ceramics, printmaking,\npainting and more',
      cta: 'Find a workshop',
      count: counts.workshops,
      countLabel: ['upcoming workshop', 'upcoming workshops'],
    },
    {
      id: 'drawing',
      href: counts.nextDrawingDate ? `/calendar?date=${counts.nextDrawingDate}` : '/calendar',
      image: '/home/tile-drawing.png',
      title: 'Drawing',
      text: 'Life drawing, sketch clubs\nand urban sketching',
      cta: 'Join a session',
      count: counts.drawing,
      countLabel: ['upcoming drawing session', 'upcoming drawing sessions'],
    },
    {
      id: 'shops',
      href: '/places?category=shop',
      image: '/home/tile-shops.png',
      title: 'Fairs & shops',
      text: 'Fairs, art markets, art supply\nand stationery shops',
      cta: 'Browse',
      count: counts.fairsAndShops,
      countLabel: ['fair or shop', 'fairs and shops'],
    },
  ];

  return (
    <section className={s.hero}>
      <p className={s.heroEyebrow}>Art events across {REGION}</p>
      <h1 className={s.heroTitle}>
        <span className="sr-only">Art events, workshops and exhibitions across {REGION}: </span>
        <span className={s.heroLine}>Bringing people together</span>{' '}
        <span className={s.heroLine}>
          through{' '}
          <em className={s.heroAccent}>
            creative
            <wbr />
            <span className={s.heroBust} aria-hidden>
              <Image src="/home/hero-bust.png" alt="" width={162} height={115} preload sizes="162px" />
              <Image src="/home/hero-bust-vignette.svg" alt="" width={188} height={188} preload className={s.heroBustVignette} />
            </span>
            discovery
          </em>
        </span>
      </h1>
      <p className={s.heroIntro}>
        {`Art isn't only for galleries. It's a life-drawing class, a first pot on the wheel, a stall full of handmade prints. There's room for everyone, so find what's on across ${REGION} and let's make something beautiful together`}
      </p>

      <div className={s.heroCards}>
        {tiles.map((t, i) => [
          i > 0 && <span key={`${t.id}-rule`} className={s.heroDivider} aria-hidden />,
          <TrackedLink
            key={t.id}
            href={t.href}
            event="home_hero_card_click"
            params={{ card: t.id, position: i + 1 }}
            className={s.heroCard}
          >
            <Image
              src={t.image}
              alt=""
              width={370}
              height={484}
              loading="eager" // above the fold
              className={s.heroCardImg}
            />
            <div className={s.heroCardText}>
              <h2 className={s.heroCardTitle}>{t.title}</h2>
              <p className={s.heroCardLead}>{t.text}</p>
            </div>
            <span className={s.heroCardCta}>
              {t.count > 0 && (
                <span className={s.heroCardCount}>
                  {t.count}
                  <span className="sr-only"> {t.countLabel[t.count === 1 ? 0 : 1]}</span>
                </span>
              )}
              <span className={s.heroCardAction}>
                {t.cta}
                <Image src="/home/arrow-blush.svg" alt="" width={18} height={18} />
              </span>
            </span>
          </TrackedLink>,
        ])}
      </div>
    </section>
  );
}

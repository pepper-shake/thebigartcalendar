import Image from 'next/image';
import TrackedLink from '@/components/analytics/TrackedLink';
import { calendarMediumHref, DRAWING_TILE_MEDIUMS, WORKSHOP_TILE_MEDIUMS, type HomeTileCounts } from '@/lib/homeTiles';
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

/** Three tiles under Editor's choice (Figma "Home page" 483:5268 → 523:9965,
 *  "Event card" 453:3767): workshops, drawing, fairs & shops — each with a
 *  live count and a call to action. */
export default function HomeTiles({ counts }: { counts: HomeTileCounts }) {
  const tiles: Tile[] = [
    {
      id: 'workshops',
      href: calendarMediumHref(WORKSHOP_TILE_MEDIUMS),
      image: '/home/tile-workshops.png',
      title: 'Workshops',
      text: 'Ceramics, printmaking,\npainting and more',
      cta: 'Find a workshop',
      count: counts.workshops,
      countLabel: ['upcoming ceramics, printmaking or painting event', 'upcoming ceramics, printmaking and painting events'],
    },
    {
      id: 'drawing',
      href: calendarMediumHref(DRAWING_TILE_MEDIUMS),
      image: '/home/tile-drawing.png',
      title: 'Drawing',
      text: 'Life drawing, sketch\nclubs, urban sketching',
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
    <section aria-label="Explore" className={s.tileSection}>
      <div className={s.tiles}>
        {tiles.map((t, i) => [
          i > 0 && <span key={`${t.id}-rule`} className={s.tileDivider} aria-hidden />,
          <TrackedLink
            key={t.id}
            href={t.href}
            event="home_hero_card_click"
            params={{ card: t.id, position: i + 1 }}
            className={s.tile}
          >
            <Image src={t.image} alt="" width={370} height={484} className={s.tileImg} />
            <div className={s.tileText}>
              <h2 className={s.tileTitle}>{t.title}</h2>
              <p className={s.tileLead}>{t.text}</p>
            </div>
            <span className={s.tileCta}>
              {t.count > 0 && (
                <span className={s.tileCount}>
                  {t.count}
                  <span className="sr-only"> {t.countLabel[t.count === 1 ? 0 : 1]}</span>
                </span>
              )}
              <span className={s.tileAction}>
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

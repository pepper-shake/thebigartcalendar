import Image from 'next/image';
import Link from 'next/link';
import s from './PhotoCollage.module.css';

type Photo = {
  src: string;
  /** Top-left inside the 404×156 collage (from Figma's rotated bounding boxes). */
  left: number;
  top: number;
  rotate: string;
  /** Mirrored left–right (only the image, so the place name reads normally). */
  mirror?: boolean;
  /** Position in the straight row the photos line up into on hover (0–4). */
  row: number;
  /** The place the photo shows; its card links to /places/<slug>. */
  place?: { name: string; slug: string };
};

// Figma "Card" 484:5492 ×5 (homepage 486:5544, waiting list's success view
// 523:9680): five white-framed photos, overlapping and tilted; later cards
// sit on top. Card 1 is Figma's rotate 171.95° + flip on y, which is the
// same as rotate −8.05° with the image mirrored left–right.
const PHOTOS: Photo[] = [
  {
    src: '/waiting-list/photo-1.png',
    left: 9.21,
    top: 7.71,
    rotate: '-8.05deg',
    mirror: true,
    row: 0,
    place: { name: 'Artlier', slug: 'artlier' },
  },
  {
    src: '/waiting-list/photo-2.png',
    left: 78,
    top: 7,
    rotate: '0deg',
    row: 1,
    place: { name: 'OPAR Perfumes', slug: 'opar-perfumes' },
  },
  {
    src: '/waiting-list/photo-3.png',
    left: 275.12,
    top: 7.82,
    rotate: '7.03deg',
    row: 4,
    place: { name: 'so.sisters.studio', slug: 'so-sisters-studio' },
  },
  {
    src: '/waiting-list/photo-4.png',
    left: 198,
    top: 6.92,
    rotate: '-2.29deg',
    row: 3,
    place: { name: 'Disco Wheel', slug: 'disco-wheel' },
  },
  {
    src: '/waiting-list/photo-5.png',
    left: 138.21,
    top: 7.71,
    rotate: '8.05deg',
    row: 2,
    place: { name: 'Plural Studio', slug: 'plural-studio' },
  },
];

/** Photo collage of people making art. `interactive` (Figma "Hover"
 *  523:10231): on hover or keyboard focus the photos straighten into a
 *  centred row 8px apart; a photo of a known place then shows a blush veil,
 *  an arrow and the place's name, and links to its page. On phones and
 *  touch screens an interactive collage is instead a straight row you swipe
 *  sideways, each place's name shown under its photo. */
export default function PhotoCollage({
  className,
  eager = false,
  interactive = false,
}: {
  className?: string;
  eager?: boolean;
  interactive?: boolean;
}) {
  const linked = interactive && PHOTOS.some((p) => p.place);
  const classes = [s.collage, interactive && s.interactive, className].filter(Boolean).join(' ');
  return (
    <div className={classes} aria-hidden={linked ? undefined : true}>
      {PHOTOS.map((p) => {
        const style = {
          '--left': `${p.left}px`,
          '--top': `${p.top}px`,
          '--rotate': p.rotate,
          '--row-left': `${-114 + p.row * 128}px`,
          '--row': p.row,
        } as React.CSSProperties;
        const img = (
          <Image
            src={p.src}
            alt=""
            width={120}
            height={140}
            sizes="120px"
            loading={eager ? 'eager' : undefined}
            className={p.mirror ? s.mirror : undefined}
          />
        );
        if (interactive && p.place) {
          return (
            <Link key={p.src} href={`/places/${p.place.slug}`} className={`${s.photo} ${s.placePhoto}`} style={style} aria-label={p.place.name}>
              {img}
              <span className={s.veil} aria-hidden>
                <Image src="/home/arrow-oxblood-16.svg" alt="" width={16} height={16} className={s.arrow} />
              </span>
              <span className={s.placeName}>{p.place.name}</span>
            </Link>
          );
        }
        return (
          <div key={p.src} className={s.photo} style={style} aria-hidden={linked ? true : undefined}>
            {img}
          </div>
        );
      })}
    </div>
  );
}

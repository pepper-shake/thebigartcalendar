import Image from 'next/image';
import s from './PhotoCollage.module.css';

// Figma "Card" 484:5492 ×5 (used on the homepage 486:5544 and the waiting
// list's success view 523:9680): five white-framed photos, overlapping and
// tilted. Positions are each card's top-left inside the 404×156 collage (from
// Figma's rotated bounding boxes); later cards sit on top. Card 1 is mirrored
// as in Figma (rotate 171.95° + flip on y).
const PHOTOS = [
  { src: '/waiting-list/photo-1.png', left: 9.21, top: 7.71, rotate: '171.95deg', flip: true },
  { src: '/waiting-list/photo-2.png', left: 78, top: 7, rotate: '0deg' },
  { src: '/waiting-list/photo-3.png', left: 275.12, top: 7.82, rotate: '7.03deg' },
  { src: '/waiting-list/photo-4.png', left: 198, top: 6.92, rotate: '-2.29deg' },
  { src: '/waiting-list/photo-5.png', left: 138.21, top: 7.71, rotate: '8.05deg' },
];

/** Decorative photo collage of people making art (hidden from screen readers). */
export default function PhotoCollage({ className, eager = false }: { className?: string; eager?: boolean }) {
  return (
    <div className={className ? `${s.collage} ${className}` : s.collage} aria-hidden>
      {PHOTOS.map((p) => (
        <div
          key={p.src}
          className={s.photo}
          style={{ left: p.left, top: p.top, rotate: p.rotate, scale: p.flip ? '1 -1' : undefined }}
        >
          <Image src={p.src} alt="" width={120} height={140} sizes="120px" loading={eager ? 'eager' : undefined} />
        </div>
      ))}
    </div>
  );
}

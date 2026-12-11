import EventCard from '@/components/events/EventCard';
import { type ArtEvent } from '@/types';

// Full-width colour bands under a detail panel (Figma "Place page" 416:3836,
// "Event page" 421:4920). Content spans the window inside the 42px page
// gutters (24px on phones), lining up with the header at any width.
export const PAGE_INNER = 'w-full px-6 md:px-[42px]';

export function Band({
  title,
  bg,
  fg,
  split = false,
  children,
}: {
  title: React.ReactNode;
  bg: string;
  fg: string;
  /** From 1024px, title left and content in a 568px column on the right,
   *  66px from the edge so it lines up with the detail panel's image
   *  (Figma "Point of view" 551:3990). Stacked below 1024px. */
  split?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section style={{ backgroundColor: bg }}>
      <div
        className={`${PAGE_INNER} flex flex-col gap-8 py-12 lg:py-[50px] ${
          split ? 'lg:flex-row lg:items-start lg:justify-between lg:gap-9 lg:pr-[66px]' : ''
        }`}
      >
        {/* Figma 416:3989: Newsreader 300, 42/48, -0.84px. */}
        <h2
          className="text-[28px] leading-[32px] lg:text-[42px] lg:leading-[48px]"
          style={{ color: fg, fontFamily: 'var(--font-serif)', fontWeight: 300, letterSpacing: '-0.02em' }}
        >
          {title}
        </h2>
        {split ? <div className="lg:w-[568px] lg:shrink-0">{children}</div> : children}
      </div>
    </section>
  );
}

/** The site's list cards, one per row, 16px apart (Figma 512:7957). */
export function EventRow({ events, hideImages = false }: { events: ArtEvent[]; hideImages?: boolean }) {
  return (
    <ul className="flex flex-col gap-4">
      {events.map((e) => (
        <li key={e.id}>
          <EventCard event={e} hideImage={hideImages} />
        </li>
      ))}
    </ul>
  );
}

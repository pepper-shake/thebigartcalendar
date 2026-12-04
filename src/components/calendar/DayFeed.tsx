'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArtEvent } from '@/types';
import EventCard from '@/components/events/EventCard';

const DAY_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTH_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Days rendered up front (server HTML) and added each time the reader nears the end. */
const DAYS_PER_BATCH = 2;

/** A request to scroll the feed to a day (a click in the day strip); `seq` makes repeat clicks count. */
export interface DayJump {
  date: string;
  seq: number;
}

interface Props {
  /** The scroll pane the feed lives in (desktop and mobile each have their own). */
  scrollRef: React.RefObject<HTMLDivElement | null>;
  /** Event days to show, in order: the opening day to the end of the month. */
  days: string[];
  eventsOn: (day: string) => ArtEvent[];
  jump: DayJump | null;
  /** The day currently at the top of the pane, as the reader scrolls. */
  onVisibleDayChange: (day: string) => void;
  /** After the month's last day: a link on to the next month with events. */
  next?: { label: string; onSelect: () => void };
}

/** Height of the strips stuck to the top of the pane (`data-feed-sticky`):
 *  scroll targets and the scroll-spy line sit below them. */
const stickyHeight = (pane: HTMLElement) =>
  pane.querySelector<HTMLElement>('[data-feed-sticky]')?.offsetHeight ?? 0;

/** Scroll position at which the strips first stick (the page title above
 *  them scrolled just out of view). */
const stickyStart = (pane: HTMLElement) => {
  const prev = pane.querySelector<HTMLElement>('[data-feed-sticky]')?.previousElementSibling;
  if (!prev) return 0;
  return prev.getBoundingClientRect().bottom - pane.getBoundingClientRect().top + pane.scrollTop;
};

const dayHeading = (day: string) => {
  const [y, m, d] = day.split('-').map(Number);
  return `${DAY_FULL[new Date(y, m - 1, d).getDay()]}, ${d} ${MONTH_FULL[m - 1]}`;
};

// The calendar's month as one continuous scroll: each event day is a section
// with its heading, and the next day's events follow when the reader reaches
// the end of the previous day's. Days are appended a few at a time as the
// reader nears the bottom (a busy month repeats every open exhibition on each
// of its days), and whichever day is at the top of the pane is reported so the
// day strip can follow along. The parent remounts it (via `key`) on a new
// month, filter or opening day.
export default function DayFeed({ scrollRef, days, eventsOn, jump, onVisibleDayChange, next }: Props) {
  const [count, setCount] = useState(DAYS_PER_BATCH);
  // A jump past what's rendered renders up to that day straight away.
  const jumpIndex = jump ? days.indexOf(jump.date) : -1;
  const shown = Math.min(days.length, Math.max(count, jumpIndex + 1));
  const sentinelRef = useRef<HTMLDivElement>(null);
  const handledJump = useRef<number | null>(null);
  // While a jump's smooth scroll runs, the scroll spy stays quiet so the day
  // strip doesn't flick through every day in between.
  const spyLocked = useRef(false);
  const unlockTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const onVisibleRef = useRef(onVisibleDayChange);
  useEffect(() => {
    onVisibleRef.current = onVisibleDayChange;
  });

  // Mounting means a new month, filter or opening day: start at the top of the
  // feed (strips just stuck, page title scrolled away — or left in view if it
  // still is) unless a jump below scrolls to its day.
  useLayoutEffect(() => {
    const pane = scrollRef.current;
    if (pane && !jump) pane.scrollTop = Math.min(pane.scrollTop, stickyStart(pane));
    // Only on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Scroll to a day picked in the strip, once it is rendered.
  useLayoutEffect(() => {
    const pane = scrollRef.current;
    if (!pane || !jump || handledJump.current === jump.seq || jumpIndex < 0 || jumpIndex >= shown) return;
    handledJump.current = jump.seq;
    const section = pane.querySelector<HTMLElement>(`[data-day="${jump.date}"]`);
    if (!section) return;
    spyLocked.current = true;
    clearTimeout(unlockTimer.current);
    unlockTimer.current = setTimeout(() => (spyLocked.current = false), 300);
    const top = section.getBoundingClientRect().top - pane.getBoundingClientRect().top + pane.scrollTop - stickyHeight(pane);
    pane.scrollTo({ top, behavior: 'smooth' });
  }, [scrollRef, jump, jumpIndex, shown]);

  // Append the next days when the end of the feed comes within ~1.5 screens,
  // or has already been flung past (into the footer). A fresh observer per
  // batch fires at once if the end is still in range.
  useEffect(() => {
    const pane = scrollRef.current;
    const sentinel = sentinelRef.current;
    if (!pane || !sentinel || shown >= days.length) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        const passed = entry.rootBounds && entry.boundingClientRect.top < entry.rootBounds.top;
        if (entry.isIntersecting || passed) setCount(Math.min(days.length, shown + DAYS_PER_BATCH));
      },
      { root: pane, rootMargin: '0px 0px 150% 0px' },
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, [scrollRef, shown, days.length]);

  // Scroll spy: the current day is the last one whose heading has passed the
  // upper third of the pane below the stuck strips (the last day, once the
  // pane can't scroll further).
  useEffect(() => {
    const pane = scrollRef.current;
    if (!pane || days.length === 0) return;
    let frame = 0;
    const spy = () => {
      const sections = pane.querySelectorAll<HTMLElement>('[data-day]');
      const offset = stickyHeight(pane);
      const line = pane.getBoundingClientRect().top + offset + (pane.clientHeight - offset) / 3;
      let current = days[0];
      for (const s of sections) {
        if (s.getBoundingClientRect().top > line) break;
        current = s.dataset.day!;
      }
      const atBottom = pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 2;
      if (atBottom && sections.length === days.length) current = days[days.length - 1];
      onVisibleRef.current(current);
    };
    const onScroll = () => {
      if (spyLocked.current) {
        clearTimeout(unlockTimer.current);
        unlockTimer.current = setTimeout(() => {
          spyLocked.current = false;
          spy();
        }, 150);
        return;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(spy);
    };
    pane.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      pane.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
      clearTimeout(unlockTimer.current);
    };
  }, [scrollRef, days]);

  if (days.length === 0) {
    return (
      <div
        className="flex items-center justify-center h-48 text-ink/60 italic"
        style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, fontSize: 18 }}
      >
        No events this month
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      {days.slice(0, shown).map((day) => (
        <section key={day} data-day={day} aria-labelledby={`day-${day}`}>
          <h2
            id={`day-${day}`}
            className="text-oxblood mb-4"
            style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, fontStyle: 'italic', fontSize: 24, lineHeight: '32px' }}
          >
            {dayHeading(day)}
          </h2>
          {/* Full-width list cards, 16px apart (Figma 512:7957). */}
          <div className="flex flex-col gap-4">
            {eventsOn(day).map((event) => (
              <EventCard key={event.id} event={event} variant="list" day={day} />
            ))}
          </div>
        </section>
      ))}
      {shown < days.length ? (
        <div ref={sentinelRef} className="h-px" aria-hidden />
      ) : (
        next && (
          <button
            onClick={next.onSelect}
            className="self-center py-6 text-oxblood italic transition-opacity hover:opacity-60"
            style={{ fontFamily: 'var(--font-serif)', fontWeight: 300, fontSize: 24, lineHeight: '32px' }}
          >
            Continue to {next.label} →
          </button>
        )
      )}
    </div>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import MonthStrip from '@/components/calendar/MonthStrip';

interface Props {
  /** "YYYY-MM" keys to list (the rolling next 12 months). */
  months: string[];
  /** Months that have workshops; each has an anchor `#month-YYYY-MM` in the grid. */
  enabled: string[];
}

/** Month strip on /workshops (Figma "Workshops" 481:4906 / "Workshops scroll"
 *  482:5006). It sticks under the site header while the cards scroll beneath
 *  it; picking a month scrolls to that month's first card, and the month whose
 *  cards are at the top of the screen is marked as active. */
export default function WorkshopsMonthNav({ months, enabled }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(enabled[0] ?? months[0]);
  // Stuck under the header, the strip drops its top rule (Figma 482:5006).
  const [stuck, setStuck] = useState(false);

  // Written on scroll (rAF-throttled): the active month is the last one whose
  // first card has reached the bottom of the strip.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const strip = ref.current;
      if (!strip) return;
      const { top, bottom } = strip.getBoundingClientRect();
      setStuck(top <= parseFloat(getComputedStyle(strip).top) + 0.5 && window.scrollY > 0);
      let current = enabled[0];
      for (const key of enabled) {
        const el = document.getElementById(`month-${key}`);
        if (el && el.getBoundingClientRect().top <= bottom + 24) current = key;
      }
      if (current) setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [enabled]);

  const handleChange = (key: string) => {
    setActive(key);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(`month-${key}`)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  const enabledSet = new Set(enabled);
  return (
    <div
      ref={ref}
      // Sits under the fixed site header (and the announcement bar): --header-offset.
      className={`sticky top-[var(--header-offset)] z-20 bg-page ${stuck ? '[&_div]:border-t-transparent' : ''}`}
    >
      {/* Phones: a sideways-scrolling strip; md+: all months spread across. */}
      <div className="md:hidden">
        <MonthStrip months={months} enabled={enabledSet} active={active} onChange={handleChange} scrollable />
      </div>
      <div className="hidden md:block">
        <MonthStrip months={months} enabled={enabledSet} active={active} onChange={handleChange} />
      </div>
    </div>
  );
}

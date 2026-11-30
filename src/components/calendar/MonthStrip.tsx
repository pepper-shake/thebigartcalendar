'use client';

import { useRef, useLayoutEffect } from 'react';
import { springScrollTo } from '@/lib/springScroll';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

interface Props {
  month: number; // 0-indexed
  months?: number[]; // 0-indexed months that have events; the rest are shown dimmed. Default all 12
  onChange: (m: number) => void;
  scrollable?: boolean;
}

export default function MonthStrip({ month, months, onChange, scrollable = false }: Props) {
  // All 12 months are always listed; months without events are dimmed and
  // can't be picked (picking one would just open the next month with events).
  const enabled = new Set(months ?? MONTHS.map((_, i) => i));
  const stripRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<(() => void) | null>(null);
  const placedRef = useRef(false);

  // Centre the active item. The first time, jump there before paint so the
  // page opens on it (not on the start of the strip, sliding over); later
  // changes spring.
  useLayoutEffect(() => {
    const strip = stripRef.current;
    const active = activeRef.current;
    if (!strip || !active || !scrollable) return;
    cancelRef.current?.();
    const target = active.offsetLeft - strip.offsetWidth / 2 + active.offsetWidth / 2;
    if (!placedRef.current) {
      placedRef.current = true;
      strip.scrollLeft = target;
      return;
    }
    cancelRef.current = springScrollTo(strip, target);
    return () => cancelRef.current?.();
  }, [month, scrollable]);

  return (
    <div
      ref={stripRef}
      className={`flex-none flex items-center border-t border-b border-rule h-[84px] ${
        scrollable
          ? 'overflow-x-auto scrollbar-hide gap-[44px] px-6 md:px-[42px]'
          : 'justify-between px-[42px] lg:px-[120px]'
      }`}
    >
      {MONTHS.map((name, i) => {
        const isActive = i === month;
        const hasEvents = enabled.has(i);
        return (
          <button
            key={i}
            ref={isActive ? activeRef : null}
            onClick={() => onChange(i)}
            disabled={!hasEvents}
            aria-current={isActive ? 'true' : undefined}
            className="flex-none text-oxblood transition-opacity hover:opacity-60 disabled:opacity-30 disabled:cursor-default"
            // Figma (283:2067): Newsreader Light 24px; the active month is
            // marked by italic semibold instead of an underline.
            style={{
              fontFamily: 'var(--font-serif)',
              fontWeight: isActive ? 600 : 300,
              fontStyle: isActive ? 'italic' : 'normal',
              fontSize: 24,
              lineHeight: '24px',
            }}
          >
            {name}
          </button>
        );
      })}
    </div>
  );
}

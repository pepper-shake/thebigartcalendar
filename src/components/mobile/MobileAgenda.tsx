'use client';

import { useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import MonthStrip from '@/components/calendar/MonthStrip';
import DateStrip from '@/components/calendar/DateStrip';

interface Props {
  month: string; // the viewed month, "YYYY-MM"
  months: string[]; // "YYYY-MM" keys the month strip lists
  enabledMonths: Set<string>; // those with events
  onMonthChange: (key: string) => void;
  selectedDate: string | null;
  onSelectedDateChange: (d: string) => void;
  eventDates: string[];
  /** The month's day-by-day feed (DayFeed), given this pane's scroll container. */
  renderFeed: (scrollRef: React.RefObject<HTMLDivElement | null>) => React.ReactNode;
  header?: React.ReactNode;
  /** Medium chips + city select, under the strips. */
  filterLine?: React.ReactNode;
  footer?: React.ReactNode;
}

export default function MobileAgenda({
  month,
  months,
  enabledMonths,
  onMonthChange,
  selectedDate,
  onSelectedDateChange,
  eventDates,
  renderFeed,
  header,
  filterLine,
  footer,
}: Props) {
  const [isScrolled, setIsScrolled] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setIsScrolled(e.currentTarget.scrollTop > 0);
  };

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative flex flex-col h-full overflow-hidden" style={{ backgroundColor: 'var(--page)' }}>

      {/* ── One scroll pane, as on desktop: the page title scrolls away, the
          month and day strips stick. ── */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto"
        onScroll={handleScroll}
      >
        {header}
        <div data-feed-sticky className="sticky top-0 z-10" style={{ backgroundColor: 'var(--page)' }}>
          <MonthStrip months={months} enabled={enabledMonths} active={month} onChange={onMonthChange} expandActive />
          <DateStrip
            eventDates={eventDates}
            selectedDate={selectedDate}
            onChange={onSelectedDateChange}
          />
        </div>
        <div>
          {/* Event cards */}
          {filterLine}
          <div className="px-6 pt-8 pb-6">
            {renderFeed(scrollRef)}
          </div>
        </div>
        {footer}
      </div>

      {/* ── Scroll-to-top FAB ── */}
      <button
        onClick={scrollToTop}
        className="absolute bottom-[42px] right-3 bg-ink rounded-full p-3 flex items-center justify-center transition-all duration-300"
        style={{
          opacity: isScrolled ? 1 : 0,
          pointerEvents: isScrolled ? 'auto' : 'none',
          transform: isScrolled ? 'scale(1)' : 'scale(0.75)',
        }}
        aria-label="Scroll to top"
      >
        <ArrowUp className="size-6 text-page" strokeWidth={1.5} />
      </button>
    </div>
  );
}

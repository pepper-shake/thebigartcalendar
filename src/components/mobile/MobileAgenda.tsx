'use client';

import { useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { CalendarFilters, EventType } from '@/types';
import { FilterSelect } from '@/components/ui/FilterSelect';
import MonthStrip from '@/components/calendar/MonthStrip';
import DateStrip from '@/components/calendar/DateStrip';
import { typeOptions } from '@/components/filters/FilterBar';
import { REGION } from '@/lib/site';

interface Props {
  period: string; // "upcoming" or a year
  periodOptions: { value: string; label: string }[];
  onPeriodChange: (v: string) => void;
  month: string; // the viewed month, "YYYY-MM"
  months: string[]; // "YYYY-MM" keys the month strip lists
  enabledMonths: Set<string>; // those with events
  onMonthChange: (key: string) => void;
  selectedDate: string | null;
  onSelectedDateChange: (d: string) => void;
  eventDates: string[];
  /** The month's day-by-day feed (DayFeed), given this pane's scroll container. */
  renderFeed: (scrollRef: React.RefObject<HTMLDivElement | null>) => React.ReactNode;
  filters: CalendarFilters;
  onFiltersChange: (f: CalendarFilters) => void;
  cities: string[];
  types: EventType[];
  footer?: React.ReactNode;
}

export default function MobileAgenda({
  period,
  periodOptions,
  onPeriodChange,
  month,
  months,
  enabledMonths,
  onMonthChange,
  selectedDate,
  onSelectedDateChange,
  eventDates,
  renderFeed,
  filters,
  onFiltersChange,
  cities,
  types,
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

      {/* ── Pinned under the fixed header, as on desktop (Figma "Scrolling"
          417:4139): the month and day strips stay on screen... ── */}
      <div className="flex-none">
        <MonthStrip months={months} enabled={enabledMonths} active={month} onChange={onMonthChange} scrollable />
        <DateStrip
          eventDates={eventDates}
          selectedDate={selectedDate}
          onChange={onSelectedDateChange}
          scrollable
        />
      </div>

      {/* ── ...while the filters scroll away with the cards. ── */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto"
        onScroll={handleScroll}
      >
        <div>
          <div className="flex items-center justify-between px-4 py-4">
            <FilterSelect
              size="sm"
              value={filters.city}
              onChange={(v) => onFiltersChange({ ...filters, city: v ?? 'all' })}
              options={[{ value: 'all', label: REGION }, ...cities.map((c) => ({ value: c, label: c }))]}
            />
            <FilterSelect
              size="sm"
              value={filters.type}
              onChange={(v) => onFiltersChange({ ...filters, type: (v ?? 'all') as EventType | 'all' })}
              options={typeOptions(types)}
            />
            <FilterSelect
              size="sm"
              value={period}
              onChange={(v) => onPeriodChange(v ?? period)}
              options={periodOptions}
            />
          </div>

          {/* Event cards */}
          <div className="px-6 pb-6">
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

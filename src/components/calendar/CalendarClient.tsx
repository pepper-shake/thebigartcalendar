'use client';

import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { ArrowUp } from 'lucide-react';
import { ArtEvent, CalendarFilters } from '@/types';
import { toDateString } from '@/lib/calendarUtils';
import { computeFacets, monthForYear, monthKey, monthRange, resolveMonth } from '@/lib/calendarFacets';
import AppHeader from '@/components/layout/AppHeader';
import MonthStrip from '@/components/calendar/MonthStrip';
import DateStrip from '@/components/calendar/DateStrip';
import DayFeed, { DayJump } from '@/components/calendar/DayFeed';
import MobileAgenda from '@/components/mobile/MobileAgenda';

interface Props {
  events: ArtEvent[];
  /** The server-rendered SiteFooter, shown at the end of each scroll pane. */
  footer?: React.ReactNode;
  /** Open on this day (YYYY-MM-DD), from /calendar?date=… (homepage day links). */
  initialDate?: string;
}

const DEFAULT_FILTERS: CalendarFilters = { type: 'all', city: 'all' };

export default function CalendarClient({ events, footer, initialDate }: Props) {
  const today = useMemo(() => new Date(), []);
  // The year/month the user asked for; what's shown is resolved against the
  // months that actually have events (below).
  const [requestedYear, setYear] = useState(initialDate ? Number(initialDate.slice(0, 4)) : today.getFullYear());
  const [requestedMonth, setMonth] = useState(initialDate ? Number(initialDate.slice(5, 7)) - 1 : today.getMonth());
  const [selectedDate, setSelectedDate] = useState<string | null>(initialDate ?? null);
  const [filters, setFiltersState] = useState<CalendarFilters>(DEFAULT_FILTERS);
  // A year picked in the period select (Jan–Dec of that year in the month
  // strip); null = "Upcoming", the rolling next 12 months.
  const [pickedYear, setPickedYear] = useState<number | null>(null);
  // The month scrolls as one feed of days (DayFeed): `visibleDate` is the day
  // at the top of the pane, which the day strip follows; `jump` asks the feed
  // to scroll to a day picked in the strip. Both reset with the month/filters.
  const [visibleDate, setVisibleDate] = useState<string | null>(null);
  const [jump, setJump] = useState<DayJump | null>(null);
  const resetFeed = () => {
    setVisibleDate(null);
    setJump(null);
  };
  const setFilters = (f: CalendarFilters) => {
    setFiltersState(f);
    resetFeed();
  };

  // Only offer years, months, types and cities that lead to events, each
  // reacting to the other filters (see src/lib/calendarFacets.ts).
  const facets = useMemo(() => computeFacets(events, filters), [events, filters]);

  // Show the requested month if it has events; otherwise the next month that
  // does (e.g. on first load, or after a filter empties the current month).
  const { year, month } = useMemo(
    () => resolveMonth(facets.monthKeys, requestedYear, requestedMonth),
    [facets.monthKeys, requestedYear, requestedMonth],
  );
  const viewedKey = monthKey(year, month);

  // Month strip: by default the rolling next 12 months from this month
  // (Dec 2026 … Nov 2027), so upcoming months are one tap away whatever their
  // year. A year picked in the select — or a viewed month outside the rolling
  // window (a past month, or one over a year ahead) — lists Jan–Dec of that
  // year instead. Months without events are dimmed.
  const rolling = useMemo(() => monthRange(today.getFullYear(), today.getMonth()), [today]);
  const stripYear = pickedYear === year ? year : rolling.includes(viewedKey) ? null : year;
  const stripMonths = useMemo(() => (stripYear === null ? rolling : monthRange(stripYear, 0)), [stripYear, rolling]);
  const enabledMonths = useMemo(() => new Set(facets.monthKeys), [facets.monthKeys]);
  const period = stripYear === null ? 'upcoming' : String(stripYear);
  const periodOptions = [
    { value: 'upcoming', label: 'Upcoming' },
    ...[...new Set([...facets.years, year])].sort().map((y) => ({ value: String(y), label: String(y) })),
  ];

  const handlePeriodChange = (v: string) => {
    if (v === 'upcoming') {
      setPickedYear(null);
      setYear(today.getFullYear());
      setMonth(today.getMonth());
    } else {
      const y = Number(v);
      setPickedYear(y);
      setYear(y);
      setMonth(monthForYear(facets.monthKeys, y, y === today.getFullYear() ? today.getMonth() : month));
    }
    setSelectedDate(null);
    resetFeed();
  };
  const [isScrolled, setIsScrolled] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setIsScrolled(e.currentTarget.scrollTop > 0);
  };

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Desktop: only the card list scrolls, so a vertical wheel over the pinned
  // site header / filters / month and day strips would do nothing. Forward it
  // to the card list (the strips keep their sideways wheel scroll).
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      const list = scrollRef.current;
      if (!list || !list.offsetParent) return; // mobile layout: list hidden
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const target = e.target instanceof Element ? e.target : null;
      if (!target || list.contains(target) || target.closest('[role="dialog"], [role="listbox"]')) return;
      for (let el: Element | null = target; el; el = el.parentElement) {
        const { overflowY } = getComputedStyle(el);
        if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight) return;
      }
      const lines = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1;
      list.scrollBy({ top: e.deltaY * lines });
    };
    document.addEventListener('wheel', onWheel, { passive: true });
    return () => document.removeEventListener('wheel', onWheel);
  }, []);

  // Month boundaries as zero-padded ISO strings, so lexicographic comparison
  // is chronological — avoids timezone pitfalls of Date parsing/comparison.
  const { firstOfMonth, lastOfMonth } = useMemo(() => {
    const pad = (n: number) => String(n).padStart(2, '0');
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    return {
      firstOfMonth: `${year}-${pad(month + 1)}-01`,
      lastOfMonth: `${year}-${pad(month + 1)}-${pad(daysInMonth)}`,
    };
  }, [year, month]);

  // Events active at any point during the viewed month (start/end inclusive),
  // including multi-day exhibitions that began before or run past it.
  const monthEvents = useMemo(() => {
    return events.filter((e) => {
      const end = e.endDate ?? e.date;
      if (e.date > lastOfMonth || end < firstOfMonth) return false;
      if (filters.type !== 'all' && e.type !== filters.type) return false;
      if (filters.city !== 'all' && e.city !== filters.city) return false;
      return true;
    });
  }, [events, firstOfMonth, lastOfMonth, filters]);

  // Every in-month day covered by an event. A multi-day exhibition contributes
  // each day it is open (clamped to the month), so it is discoverable on any of
  // those days — not only its opening date.
  const eventDates = useMemo(() => {
    const days = new Set<string>();
    for (const e of monthEvents) {
      const rawEnd = e.endDate ?? e.date;
      const start = e.date < firstOfMonth ? firstOfMonth : e.date;
      const end = rawEnd > lastOfMonth ? lastOfMonth : rawEnd;
      const [y, m, d] = start.split('-').map(Number);
      const cur = new Date(y, m - 1, d);
      for (let s = toDateString(cur); s <= end; cur.setDate(cur.getDate() + 1), s = toDateString(cur)) {
        days.add(s);
      }
    }
    return [...days].sort();
  }, [monthEvents, firstOfMonth, lastOfMonth]);

  // The date to show: keep the user's explicit selection while it's still a
  // valid event date this month. Otherwise, in the current month, open on today
  // (or the next event day after it); in any other month, open on its first
  // event day. The strip still lists every event day of the month, so earlier
  // days stay reachable by scrolling back. Derived during render rather than
  // pushed into state from an effect, to avoid cascading renders.
  const effectiveSelectedDate = useMemo<string | null>(() => {
    if (eventDates.length === 0) return null;
    if (selectedDate && eventDates.includes(selectedDate)) return selectedDate;
    if (year === today.getFullYear() && month === today.getMonth()) {
      const todayStr = toDateString(today);
      return eventDates.find((d) => d >= todayStr) ?? eventDates[eventDates.length - 1];
    }
    return eventDates[0];
  }, [eventDates, selectedDate, year, month, today]);

  // The feed runs from the opening day to the end of the month.
  const feedDays = useMemo(
    () => (effectiveSelectedDate ? eventDates.filter((d) => d >= effectiveSelectedDate) : []),
    [eventDates, effectiveSelectedDate],
  );
  // The strip highlights the day being read, falling back to the opening day.
  const activeDate = visibleDate && feedDays.includes(visibleDate) ? visibleDate : effectiveSelectedDate;

  // Events that cover a date (start ≤ date ≤ end).
  const eventsOn = useCallback(
    (day: string) => monthEvents.filter((e) => e.date <= day && (e.endDate ?? e.date) >= day),
    [monthEvents],
  );

  const handleMonthChange = (key: string) => {
    setYear(Number(key.slice(0, 4)));
    setMonth(Number(key.slice(5)) - 1);
    setSelectedDate(null);
    resetFeed();
  };

  // A day picked in the strip: scroll down to it if it's in the feed,
  // otherwise (an earlier day) restart the feed from it.
  const handleDateChange = (d: string) => {
    if (!effectiveSelectedDate || d < effectiveSelectedDate) setSelectedDate(d);
    setVisibleDate(d);
    setJump((j) => ({ date: d, seq: (j?.seq ?? 0) + 1 }));
  };

  // After the month's last day, offer the next month that has events.
  const nextKey = facets.monthKeys.find((k) => k > monthKey(year, month));
  const next = nextKey
    ? {
        label: new Date(Number(nextKey.slice(0, 4)), Number(nextKey.slice(5)) - 1, 1).toLocaleString('en-GB', { month: 'long' }),
        onSelect: () => {
          setYear(Number(nextKey.slice(0, 4)));
          setMonth(Number(nextKey.slice(5)) - 1);
          setSelectedDate(null);
          resetFeed();
        },
      }
    : undefined;
  const feedKey = `${firstOfMonth}|${effectiveSelectedDate}|${filters.type}|${filters.city}`;
  const renderFeed = (ref: React.RefObject<HTMLDivElement | null>, layout: 'grid' | 'column') => (
    <DayFeed
      key={feedKey}
      scrollRef={ref}
      days={feedDays}
      eventsOn={eventsOn}
      layout={layout}
      jump={jump}
      onVisibleDayChange={setVisibleDate}
      next={next}
    />
  );

  return (
    <>
      {/* ── Desktop ─────────────────────────────────────── */}
      <div className="hidden md:flex flex-col h-full overflow-hidden relative" style={{ backgroundColor: 'var(--page)' }}>

        {/* Pinned under the site header (Figma "Scrolling" 417:4139): the
            month and day strips stay on screen... */}
        <div className="flex-none">
          <MonthStrip months={stripMonths} enabled={enabledMonths} active={viewedKey} onChange={handleMonthChange} />
          <DateStrip eventDates={eventDates} selectedDate={activeDate} onChange={handleDateChange} />
        </div>

        {/* ...while the filter row scrolls away with the cards. */}
        <div
          ref={scrollRef}
          className="flex-1 min-h-0 overflow-y-auto"
          onScroll={handleScroll}
        >
          <AppHeader
            period={period}
            periodOptions={periodOptions}
            onPeriodChange={handlePeriodChange}
            filters={filters}
            onFiltersChange={setFilters}
            cities={facets.cities}
            types={facets.types}
          />
          <main className="px-[42px] py-4">
            {renderFeed(scrollRef, 'grid')}
          </main>
          {footer}
        </div>

        {/* Scroll-to-top FAB */}
        <button
          onClick={scrollToTop}
          className="absolute bottom-9 right-6 bg-ink rounded-full p-3 flex items-center justify-center transition-all duration-300"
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

      {/* ── Mobile ──────────────────────────────────────── */}
      <div className="flex md:hidden flex-col h-full overflow-hidden">
        <MobileAgenda
          period={period}
          periodOptions={periodOptions}
          onPeriodChange={handlePeriodChange}
          month={viewedKey}
          months={stripMonths}
          enabledMonths={enabledMonths}
          onMonthChange={handleMonthChange}
          selectedDate={activeDate}
          onSelectedDateChange={handleDateChange}
          eventDates={eventDates}
          renderFeed={(ref) => renderFeed(ref, 'column')}
          filters={filters}
          onFiltersChange={setFilters}
          cities={facets.cities}
          types={facets.types}
          footer={footer}
        />
      </div>
    </>
  );
}

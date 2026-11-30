'use client';

import { CalendarFilters, EventType } from '@/types';
import FilterBar from '@/components/filters/FilterBar';
import { FilterSelect } from '@/components/ui/FilterSelect';

interface Props {
  /** The period select: "upcoming" (rolling 12 months) or a year. */
  period: string;
  periodOptions: { value: string; label: string }[];
  onPeriodChange: (v: string) => void;
  filters: CalendarFilters;
  onFiltersChange: (f: CalendarFilters) => void;
  cities: string[];
  types: EventType[];
}

export default function AppHeader({ period, periodOptions, onPeriodChange, filters, onFiltersChange, cities, types }: Props) {
  return (
    // Figma "Calendar" 387:2619: under the day strip, place and type left, the
    // year right, in a 76px row (16px above and below the 44px controls).
    <div className="flex-none flex items-center justify-between px-[42px] py-4">
      <FilterBar filters={filters} onChange={onFiltersChange} cities={cities} types={types} />

      <FilterSelect
        value={period}
        onChange={(v) => onPeriodChange(v ?? period)}
        options={periodOptions}
      />
    </div>
  );
}

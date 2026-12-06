'use client';

import Image from 'next/image';
import { Select as SelectPrimitive } from '@base-ui/react/select';
import { CalendarFilters } from '@/types';
import { MEDIUMS } from '@/lib/medium';

// ISO codes for the city labels ("Lisbon, PT"); a country not listed shows in full.
const COUNTRY_CODES: Record<string, string> = {
  Portugal: 'PT', Spain: 'ES', France: 'FR', Italy: 'IT', Germany: 'DE', Netherlands: 'NL',
  Belgium: 'BE', 'United Kingdom': 'UK', Ireland: 'IE', Austria: 'AT', Switzerland: 'CH',
  Denmark: 'DK', Sweden: 'SE', Norway: 'NO', Finland: 'FI', Poland: 'PL', Czechia: 'CZ',
  'Czech Republic': 'CZ', Hungary: 'HU', Greece: 'GR', Lithuania: 'LT', Latvia: 'LV', Estonia: 'EE',
};

const cityLabel = ({ city, country }: { city: string; country: string }) =>
  country ? `${city}, ${COUNTRY_CODES[country] ?? country}` : city;

const meta: React.CSSProperties = { fontFamily: 'var(--font-meta)', fontWeight: 400, fontSize: 14, lineHeight: '14px' };

interface Props {
  filters: CalendarFilters;
  onChange: (f: CalendarFilters) => void;
  /** Medium slugs that have events (calendarFacets). */
  mediums: string[];
  cities: { city: string; country: string }[];
}

/** Calendar filter line (Figma 516:8280): medium chips on the left, a city
 *  select on the right, on a cream band under the day strip. The chips scroll
 *  sideways when they don't fit (phones). */
export default function FilterLine({ filters, onChange, mediums, cities }: Props) {
  const chips = [{ slug: 'all', label: 'All' }, ...MEDIUMS.filter((m) => mediums.includes(m.slug) || filters.mediums.includes(m.slug))];
  const cityOptions = [{ value: 'all', label: 'All' }, ...cities.map((c) => ({ value: c.city, label: cityLabel(c) }))];
  const current = cityOptions.find((o) => o.value === filters.city)?.label ?? filters.city;

  return (
    <div className="flex items-center gap-4 py-4 px-6 md:px-[42px]" style={{ backgroundColor: '#F2EFE4' }}>
      <div className="flex-1 min-w-0 flex items-center gap-[2px] overflow-x-auto scrollbar-hide" role="group" aria-label="Filter by medium">
        {chips.map((c) => {
          // Several chips can be on at once (from /calendar?medium=a,b); a click
          // shows just that medium, "All" clears them.
          const active = c.slug === 'all' ? filters.mediums.length === 0 : filters.mediums.includes(c.slug);
          return (
            <button
              key={c.slug}
              type="button"
              aria-pressed={active}
              onClick={() => onChange({ ...filters, mediums: c.slug === 'all' ? [] : [c.slug] })}
              className={`flex-none whitespace-nowrap px-[14px] py-[12px] transition-colors ${active ? '' : 'hover:bg-[#E5E1D3]'}`}
              style={{ ...meta, backgroundColor: active ? '#5A1F2E' : '#F2EFE4', color: active ? '#F2EFE4' : '#5A1F2E' }}
            >
              {c.label}
            </button>
          );
        })}
      </div>

      <SelectPrimitive.Root value={filters.city} onValueChange={(v) => onChange({ ...filters, city: (v as string | null) ?? 'all' })}>
        <SelectPrimitive.Trigger
          aria-label="City"
          className="flex-none flex items-center gap-[5px] px-[8px] py-[6px] rounded-[8px] cursor-pointer outline-none select-none transition-colors hover:bg-[#E5E1D3] aria-expanded:bg-[#E5E1D3] focus-visible:outline focus-visible:outline-1 focus-visible:outline-oxblood"
        >
          <span style={{ ...meta, color: '#9F8080' }}>City:</span>
          <span className="whitespace-nowrap" style={{ ...meta, color: '#5A1F2E' }}>{current}</span>
          {/* Figma "Table only/Sorting" icon */}
          <Image src="/icons/sort.svg" alt="" width={16} height={16} className="flex-none" />
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Positioner side="bottom" sideOffset={6} align="end" alignItemWithTrigger={false} className="isolate z-50">
            <SelectPrimitive.Popup className="p-[6px] min-w-(--anchor-width) max-h-[60vh] overflow-y-auto outline-none shadow-[0_4px_20px_rgb(56_52_48/0.15)]" style={{ backgroundColor: '#FAF9F3' }}>
              <SelectPrimitive.List>
                {cityOptions.map((o) => (
                  <SelectPrimitive.Item
                    key={o.value}
                    value={o.value}
                    className="flex items-center px-[10px] h-[36px] cursor-pointer outline-none select-none whitespace-nowrap text-oxblood data-[selected]:bg-[#5A1F2E] data-[selected]:text-[#F2EFE4] data-[highlighted]:bg-[#E5E1D3] data-[highlighted]:data-[selected]:bg-[#5A1F2E]"
                    style={meta}
                  >
                    <SelectPrimitive.ItemText>{o.label}</SelectPrimitive.ItemText>
                  </SelectPrimitive.Item>
                ))}
              </SelectPrimitive.List>
            </SelectPrimitive.Popup>
          </SelectPrimitive.Positioner>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </div>
  );
}

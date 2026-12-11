import Link from 'next/link';
import type { WeekendCity } from '@/lib/weekend';

// One chip per city with something on this weekend, each with its count,
// linking to that city's "This weekend" page (docs/product/this-weekend.md).
// The current city, if any, is filled in oxblood. Used on the weekend pages
// (the city switcher) and the homepage band.
export default function WeekendCityChips({
  cities,
  current,
  label,
  className,
}: {
  cities: WeekendCity[];
  current?: string;
  label: string;
  className?: string;
}) {
  return (
    <nav aria-label={label} className={className}>
      <ul className="flex flex-wrap gap-2">
        {cities.map((c) => {
          const isCurrent = c.slug === current;
          return (
            <li key={c.slug}>
              <Link
                href={`/cities/${c.slug}/this-weekend`}
                aria-current={isCurrent ? 'page' : undefined}
                className={`inline-flex items-baseline gap-1.5 px-[14px] py-[10px] transition-colors ${
                  isCurrent ? 'bg-[#5A1F2E] text-[#F2EFE4]' : 'bg-[#E5E1D3] text-[#5A1F2E] hover:bg-[#D9D4C2]'
                }`}
                style={{ fontFamily: 'var(--font-meta)', fontWeight: 400, fontSize: 14, lineHeight: '18px' }}
              >
                {c.name}
                <span style={{ opacity: 0.62 }}>{c.count}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

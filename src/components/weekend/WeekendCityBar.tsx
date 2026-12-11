import Link from 'next/link';
import type { WeekendCity } from '@/lib/weekend';
import w from './Weekend.module.css';

/** The weekend page's city bar (Figma 551:5233): a tab per city with
 *  something on, each a link to that city's weekend page, the current one
 *  filled; "43 events on" on the right. */
export default function WeekendCityBar({
  cities,
  current,
  total,
}: {
  cities: WeekendCity[];
  current: string;
  total: string;
}) {
  return (
    <div className={w.bar}>
      <nav aria-label="Cities this weekend" className={w.tabs}>
        {cities.map((c) => (
          <Link
            key={c.slug}
            href={`/cities/${c.slug}/this-weekend`}
            aria-current={c.slug === current ? 'page' : undefined}
            className={w.tab}
          >
            {c.name} <span className={w.count}>({c.count})</span>
          </Link>
        ))}
      </nav>
      <p className={w.total}>{total}</p>
    </div>
  );
}

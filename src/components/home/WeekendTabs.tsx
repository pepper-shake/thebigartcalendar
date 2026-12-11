'use client';

import { Children, useState } from 'react';
import TrackedLink from '@/components/analytics/TrackedLink';
import type { WeekendCity } from '@/lib/weekend';
import s from './Home.module.css';
import w from '@/components/weekend/Weekend.module.css';

// The interactive part of the homepage's "Art events this weekend" band
// (WeekendBand): the city tabs switch which city's cards show, and "See
// what's on this weekend" follows the selected city. The cards (children, one
// panel per city, same order as `cities`) are all in the HTML; the hidden
// ones carry `hidden`.
export default function WeekendTabs({
  label,
  cities,
  children,
}: {
  /** "Sat 12 – Sun 13 Dec" */
  label: string;
  cities: WeekendCity[];
  children: React.ReactNode;
}) {
  const [active, setActive] = useState(0);
  const panels = Children.toArray(children);
  const city = cities[active] ?? cities[0];

  return (
    <section aria-labelledby="this-weekend" className={s.band}>
      <div className={`${s.wrap} ${s.weekendHead}`}>
        <div className={s.weekendTitleRow}>
          <div>
            <p className={s.weekendDates}>{label}</p>
            {/* The selected city's name. The server renders the busiest city
                (Lisbon), so that's the version search engines read. */}
            <h2 id="this-weekend" className={s.weekendTitle}>
              {`Art events this weekend in ${city.name}`}
            </h2>
          </div>
          <TrackedLink
            href={`/cities/${city.slug}/this-weekend`}
            event="weekend_shortcut_click"
            params={{ from: 'home', city: city.slug }}
            className={s.weekendMore}
          >
            See what&apos;s on this weekend
          </TrackedLink>
        </div>

        {cities.length > 1 && (
          <div role="tablist" aria-label="City" className={w.tabs}>
            {cities.map((c, i) => (
              <button
                key={c.slug}
                type="button"
                role="tab"
                id={`weekend-tab-${c.slug}`}
                aria-selected={i === active}
                aria-controls={`weekend-panel-${c.slug}`}
                tabIndex={i === active ? 0 : -1}
                className={w.tab}
                onClick={() => setActive(i)}
                onKeyDown={(e) => {
                  const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
                  if (!step) return;
                  e.preventDefault();
                  const next = (i + step + cities.length) % cities.length;
                  setActive(next);
                  document.getElementById(`weekend-tab-${cities[next].slug}`)?.focus();
                }}
              >
                {c.name} <span className={w.count}>({c.count})</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {panels.map((panel, i) => (
        <div
          key={cities[i]?.slug ?? i}
          id={`weekend-panel-${cities[i]?.slug}`}
          role={cities.length > 1 ? 'tabpanel' : undefined}
          aria-labelledby={cities.length > 1 ? `weekend-tab-${cities[i]?.slug}` : undefined}
          hidden={i !== active}
        >
          {panel}
        </div>
      ))}
    </section>
  );
}

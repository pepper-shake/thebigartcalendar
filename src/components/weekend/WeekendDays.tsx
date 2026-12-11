'use client';

import { Children, useState } from 'react';
import w from './Weekend.module.css';

// The weekend page's day strip (Figma 551:5228): the month, then Saturday and
// Sunday (only the days still to come). Picking a day shows that day's cards.
// Every day's cards are in the HTML (children, one panel per day, same order
// as `days`); the hidden one carries `hidden`.
export default function WeekendDays({
  month,
  days,
  children,
}: {
  /** "December 2026" */
  month: string;
  days: { iso: string; label: string }[];
  children: React.ReactNode;
}) {
  const [active, setActive] = useState(0);
  const panels = Children.toArray(children);

  return (
    <>
      <div className={w.days}>
        <span className={w.month}>{month}</span>
        <div role="tablist" aria-label="Day" className="contents">
          {days.map((d, i) => (
            <button
              key={d.iso}
              type="button"
              role="tab"
              id={`day-tab-${d.iso}`}
              aria-selected={i === active}
              aria-controls={`day-panel-${d.iso}`}
              tabIndex={i === active ? 0 : -1}
              className={w.day}
              onClick={() => setActive(i)}
              onKeyDown={(e) => {
                const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
                if (!step) return;
                e.preventDefault();
                const next = (i + step + days.length) % days.length;
                setActive(next);
                document.getElementById(`day-tab-${days[next].iso}`)?.focus();
              }}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>
      {panels.map((panel, i) => (
        <div
          key={days[i]?.iso ?? i}
          id={`day-panel-${days[i]?.iso}`}
          role="tabpanel"
          aria-labelledby={`day-tab-${days[i]?.iso}`}
          hidden={i !== active}
        >
          {panel}
        </div>
      ))}
    </>
  );
}

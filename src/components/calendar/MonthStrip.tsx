'use client';

import { useRef, useLayoutEffect } from 'react';
import { springScrollTo } from '@/lib/springScroll';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_FULL = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

interface Props {
  /** "YYYY-MM" keys to list, in order (the rolling next 12 months, or one calendar year). */
  months: string[];
  /** Keys that have events; the rest are shown dimmed and can't be picked. */
  enabled: Set<string>;
  active: string;
  onChange: (key: string) => void;
  scrollable?: boolean;
  /** Calendar page (Figma 512:7931): months left-aligned 40px apart at 22px,
   *  in order; the active one stays in its place, spelled out with its year
   *  ("January 2027", SemiBold Italic). The strip scrolls sideways when it
   *  overflows, keeping the active month in view. */
  expandActive?: boolean;
}

export default function MonthStrip(props: Props) {
  return props.expandActive ? <ExpandedStrip {...props} /> : <SpreadStrip {...props} />;
}

function ExpandedStrip({ months, enabled, active, onChange }: Props) {
  const stripRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLSpanElement>(null);
  const cancelRef = useRef<(() => void) | null>(null);
  const placedRef = useRef(false);

  // Keep the active month in view where the strip overflows (phones): centre
  // it, jumping there before first paint and springing on later changes.
  // Where everything fits, the target clamps to 0 and nothing moves.
  useLayoutEffect(() => {
    const strip = stripRef.current;
    const el = activeRef.current;
    if (!strip || !el) return;
    cancelRef.current?.();
    const target = Math.max(0, el.offsetLeft - strip.offsetWidth / 2 + el.offsetWidth / 2);
    if (!placedRef.current) {
      placedRef.current = true;
      strip.scrollLeft = target;
      return;
    }
    cancelRef.current = springScrollTo(strip, target);
    return () => cancelRef.current?.();
  }, [active]);

  const font = (isActive: boolean): React.CSSProperties => ({
    fontFamily: 'var(--font-serif)',
    fontWeight: isActive ? 600 : 300,
    fontStyle: isActive ? 'italic' : 'normal',
    fontSize: 22,
    lineHeight: '22px',
  });

  return (
    <div
      ref={stripRef}
      className="relative flex-none flex items-center gap-10 border-t border-b border-rule h-[72px] overflow-x-auto scrollbar-hide px-6 md:px-[42px]"
    >
      {months.map((key) => {
        const [y, m] = key.split('-').map(Number);
        if (key === active) {
          return (
            <span key={key} ref={activeRef} aria-current="true" className="flex-none whitespace-nowrap text-oxblood" style={font(true)}>
              {MONTHS_FULL[m - 1]} {y}
            </span>
          );
        }
        return (
          <button
            key={key}
            onClick={() => onChange(key)}
            disabled={!enabled.has(key)}
            aria-label={`${MONTHS_FULL[m - 1]} ${y}`}
            className="flex-none text-oxblood transition-opacity hover:opacity-60 disabled:opacity-30 disabled:cursor-default"
            style={font(false)}
          >
            {MONTHS[m - 1]}
          </button>
        );
      })}
    </div>
  );
}

/** Workshops: all months spread across the row (or scrolling, on phones),
 *  the active one marked in place. */
function SpreadStrip({ months, enabled, active, onChange, scrollable = false }: Props) {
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
  }, [active, scrollable]);

  return (
    <div
      ref={stripRef}
      className={`flex-none flex items-center border-t border-b border-rule h-[84px] ${
        scrollable
          ? 'overflow-x-auto scrollbar-hide gap-[44px] px-6 md:px-[42px]'
          : 'justify-between px-[42px] lg:px-[120px]'
      }`}
    >
      {months.map((key, i) => {
        const [y, m] = key.split('-').map(Number);
        const isActive = key === active;
        const hasEvents = enabled.has(key);
        // Where the list crosses into a new year (the rolling view's January),
        // a small year tag marks it.
        const yearTag = i > 0 && m === 1 ? y : null;
        return (
          <button
            key={key}
            ref={isActive ? activeRef : null}
            onClick={() => onChange(key)}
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
            {yearTag && (
              <span
                className="mr-1.5 align-super"
                style={{ fontFamily: 'var(--font-meta)', fontWeight: 400, fontStyle: 'normal', fontSize: 12, lineHeight: '12px' }}
              >
                {yearTag}
              </span>
            )}
            {MONTHS[m - 1]}
          </button>
        );
      })}
    </div>
  );
}

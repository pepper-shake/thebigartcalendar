'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

/** A thin oxblood bar along the top of the window from the moment an internal
 *  link to another page is clicked until that page arrives, so a slow
 *  navigation never looks like a missed click. Same-page links (calendar
 *  filters, anchors), new tabs and modified clicks are ignored. */
export default function NavProgress() {
  const pathname = usePathname();
  // The path a navigation started from; null when no navigation is pending.
  const [from, setFrom] = useState<string | null>(null);
  const state: 'idle' | 'loading' | 'done' = from === null ? 'idle' : from === pathname ? 'loading' : 'done';

  // The new page is in: let the bar finish filling and fade, then reset it.
  // While loading, never leave it stuck if the navigation is cancelled or fails.
  useEffect(() => {
    if (state === 'idle') return;
    const t = setTimeout(() => setFrom(null), state === 'done' ? 450 : 15_000);
    return () => clearTimeout(t);
  }, [state]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || !a.href || a.hasAttribute('download')) return;
      if (a.target && a.target !== '_self') return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      setFrom(location.pathname);
    }
    // Capture phase, and no defaultPrevented check: next/link cancels every
    // click it routes itself. A navigation that never happens just times out.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]"
      // Done: the bar finishes filling, then fades; idle resets it unseen.
      style={{ opacity: state === 'loading' ? 1 : 0, transition: state === 'done' ? 'opacity 250ms ease-out 150ms' : 'none' }}
    >
      <div
        className="h-full origin-left bg-[#5A1F2E]"
        style={{
          // Creeps towards 85% while waiting (slowing as it goes), snaps to the end on arrival.
          transform: `scaleX(${state === 'loading' ? 0.85 : state === 'done' ? 1 : 0})`,
          transition:
            state === 'loading' ? 'transform 8s cubic-bezier(0.1, 0.7, 0.2, 1)' : state === 'done' ? 'transform 200ms ease-out' : 'none',
        }}
      />
    </div>
  );
}

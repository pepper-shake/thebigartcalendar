'use client';

import { useLinkStatus } from 'next/link';

/** Fades a card as soon as its link is clicked, while the next page loads, so
 *  a slow navigation doesn't look like a missed click (and invite more
 *  clicks). Must sit inside the <Link>; it covers the nearest positioned
 *  ancestor (the card). Always rendered, toggled by opacity, so nothing shifts. */
export default function PendingVeil() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[2] transition-opacity duration-150"
      style={{ backgroundColor: 'var(--page)', opacity: pending ? 0.5 : 0 }}
    />
  );
}

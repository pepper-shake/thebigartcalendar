'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';
import type { Announcement } from '@/lib/announcements';

// A thin oxblood band under the site header (docs/product/announcement-bar.md)
// that shows one message at a time, crossfading to the next every 5 s. Every
// message is in the HTML (real links, crawlable); the hidden ones are `inert`.
// Rotation pauses while the pointer or keyboard focus is on the bar and is
// off for reduced motion.
const INTERVAL = 5000;

/** `inFlow`: sits at the top of the page and scrolls away with it instead of
 *  being pinned (blog landings, whose scroll scenes pin to the very top). */
export default function AnnouncementBar({ items, inFlow = false }: { items: Announcement[]; inFlow?: boolean }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (items.length < 2 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = window.setInterval(() => setIndex((i) => (i + 1) % items.length), INTERVAL);
    return () => window.clearInterval(t);
  }, [items.length, paused]);

  if (items.length === 0) return null;

  return (
    <div
      className={inFlow ? 'announce announce-in-flow' : 'announce'}
      role="region"
      aria-label="Announcements"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      data-nosnippet
    >
      {items.map((a, i) => (
        <Link
          key={a.id}
          href={a.href}
          prefetch={false}
          data-active={i === index ? '' : undefined}
          inert={i !== index}
          onClick={() => trackEvent('announcement_click', { id: a.id })}
        >
          {a.text} <span aria-hidden>→</span>
        </Link>
      ))}
    </div>
  );
}

import type { WeekendSummary } from '@/lib/weekendSummary';

// Messages for the announcement bar under the site header
// (docs/product/announcement-bar.md). Built on the server in the root layout;
// the bar shows one at a time. Seasonal ones carry an `until` date and drop
// off by themselves.

export interface Announcement {
  /** Sent with the GA event `announcement_click`. */
  id: string;
  text: string;
  href: string;
}

interface Seasonal extends Announcement {
  /** Last day shown, YYYY-MM-DD (inclusive). */
  until: string;
}

/** Hand-written messages. Add a line here to announce something; past its
 *  `until` date it disappears. */
const SEASONAL: Seasonal[] = [
  {
    id: 'christmas-workshops',
    text: 'Christmas workshops in Lisbon: make your gifts by hand',
    href: '/blog/christmas-workshops-lisbon',
    until: '2026-12-24',
  },
];

export function buildAnnouncements(weekend: WeekendSummary | null, today: string): Announcement[] {
  const list: Announcement[] = [];
  if (weekend?.top) {
    const { name, slug, count } = weekend.top;
    list.push({
      id: 'this-weekend',
      text: `This weekend in ${name}: ${count} art event${count === 1 ? '' : 's'}`,
      href: `/cities/${slug}/this-weekend`,
    });
  }
  for (const s of SEASONAL) if (today <= s.until) list.push({ id: s.id, text: s.text, href: s.href });
  list.push({ id: 'waiting-list', text: 'Make art with people, not alone. Join the waiting list', href: '/waiting-list' });
  return list;
}

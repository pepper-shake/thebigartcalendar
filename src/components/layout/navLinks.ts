import { WEEKEND_HREF } from '@/lib/weekend';

// The site's main navigation, shared by the desktop bar (SiteHeader) and the
// menu drawer (MenuPanel) so the two always list the same pages in the same
// order. `panel` marks the links that open a drop-down panel on desktop;
// `short` is the desktop label where the full one doesn't fit beside the logo.
export type NavPanel = 'calendar' | 'places';

export const NAV_LINKS: { label: string; short?: string; href: string; panel?: NavPanel }[] = [
  { label: 'Calendar', href: '/calendar', panel: 'calendar' },
  // "Weekend" in the bar: five links must fit left of the logo at 1024px.
  { label: 'This weekend', short: 'Weekend', href: WEEKEND_HREF },
  // Spaces and shops together: /places lists both.
  { label: 'Places', href: '/places', panel: 'places' },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
];

// The bar's right-hand button, repeated at the foot of the drawer.
export const JOIN_LINK = { label: 'Join', href: '/waiting-list' };

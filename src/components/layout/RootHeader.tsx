'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import MenuPanel from './MenuPanel';
import SiteHeader from './SiteHeader';
import AnnouncementBar from './AnnouncementBar';
import type { Announcement } from '@/lib/announcements';
import { isBlogLandingPath } from '@/lib/blogPosts';
import type { HeaderMenu } from '@/lib/headerMenu';

export default function RootHeader({
  hiddenHrefs = [],
  menu,
  announcements = [],
}: {
  hiddenHrefs?: string[];
  menu: HeaderMenu;
  announcements?: Announcement[];
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();

  // Blog landings are standalone pages with their own wordmark; they keep only
  // the announcement bar (at the top, but scrolling away: their scroll scenes
  // pin to the very top of the screen) and the menu button under it (cream, top-right, scrolling away with the page): the "+"
  // from 768px (Figma "Application/plus" 355:2860), "Menu" on phones.
  if (isBlogLandingPath(pathname)) {
    return (
      <>
        <AnnouncementBar items={announcements} inFlow />
        <button
          onClick={() => setIsMenuOpen(true)}
          aria-label="Open menu"
          className="absolute z-30 right-3 top-[calc(var(--announce-h)+14px)] hidden md:flex items-center justify-center size-[54px] hover:opacity-60 transition-opacity"
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- 54px vector icon */}
          <img src="/blog/menu-plus.svg" alt="" width={54} height={54} />
        </button>
        {/* Phones (Figma "Mob" 370:3952): a cream "Menu" label, Geist Light 18. */}
        <button
          onClick={() => setIsMenuOpen(true)}
          className="absolute z-30 right-6 top-[calc(var(--announce-h)+24px)] md:hidden text-[#f2efe4] hover:opacity-60 transition-opacity"
          style={{ fontFamily: 'var(--font-meta)', fontWeight: 300, fontSize: 18, lineHeight: '23px' }}
        >
          Menu
        </button>
        <MenuPanel isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} hiddenHrefs={hiddenHrefs} />
      </>
    );
  }

  // Every other page, the homepage included: the site header (SiteHeader),
  // the cream bar, with the announcement bar pinned above it on every page.
  return (
    <>
      <AnnouncementBar items={announcements} />
      <SiteHeader onOpenMenu={() => setIsMenuOpen(true)} pathname={pathname} menu={menu} />
      <MenuPanel isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} hiddenHrefs={hiddenHrefs} />
    </>
  );
}

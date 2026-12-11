'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { EventImage } from '@/components/events/EventImage';
import { REGION } from '@/lib/site';
import { WEEKEND_HREF } from '@/lib/weekend';
import type { HeaderMenu, MenuCard } from '@/lib/headerMenu';

// The site header on every page except blog landings (Figma "Site header"
// 506:7538, desktop 506:7539): a fixed cream bar with oxblood text — Geist
// links on the left (Figma's three plus About) (a "Menu" button below 1024px), the two-line wordmark centred
// and a blush "Join" button on the right that opens the waiting list. Hovering
// or focusing Calendar or Places (from xl) drops a panel under the bar: a
// short blurb, a "See all" link and three preview cards (data from the root
// layout, src/lib/headerMenu.ts). A spacer holds the bar's place in the page
// flow. Styles: `.site-header` in globals.css.

type PanelKey = keyof HeaderMenu;

const LINKS: { label: string; href: string; panel?: PanelKey }[] = [
  { label: 'Calendar', href: '/calendar', panel: 'calendar' },
  // "Weekend", not "This weekend": five links must fit left of the logo at 1024px.
  { label: 'Weekend', href: WEEKEND_HREF },
  // Spaces and shops together: /places lists both.
  { label: 'Places', href: '/places', panel: 'places' },
  { label: 'Blog', href: '/blog' },
  { label: 'About', href: '/about' },
];

const PANELS: Record<PanelKey, { label: string; blurb: string; more: string; moreHref: string }> = {
  calendar: {
    label: 'Upcoming events',
    blurb: `Browse every upcoming art event in ${REGION} by date: exhibitions, openings, workshops, art fairs, talks and performances in Lisbon, Porto and beyond.`,
    more: 'See all events',
    moreHref: '/calendar',
  },
  places: {
    label: 'Art spaces and shops',
    blurb: `Find galleries, studios, cafés and creative shops across ${REGION} that host art workshops and meetups or sell sketchbooks, art supplies and handmade pieces by local makers.`,
    more: 'See all places',
    moreHref: '/places',
  },
};

function Card({ card }: { card: MenuCard }) {
  return (
    <Link href={card.href} className="site-header-card" data-kind={card.kind}>
      {(card.chip || card.aside) && (
        <div className="site-header-card-type">
          {card.chip && <span className="site-header-card-chip">{card.chip}</span>}
          {card.aside && <span>{card.aside}</span>}
        </div>
      )}
      {card.above && <p className="site-header-card-above">{card.above}</p>}
      <p className="site-header-card-title">{card.title}</p>
      {card.image && (
        <EventImage candidates={[card.image]} alt="" loading="lazy" className="site-header-card-img" />
      )}
      {card.lines.length > 0 && (
        <div className="site-header-card-meta">
          {card.lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      )}
    </Link>
  );
}

export default function SiteHeader({
  onOpenMenu,
  pathname,
  menu,
}: {
  onOpenMenu: () => void;
  pathname: string;
  menu: HeaderMenu;
}) {
  // The open panel belongs to the page it was opened on, so navigating closes it.
  const [open, setOpen] = useState<{ key: PanelKey; path: string } | null>(null);
  const active = open && open.path === pathname ? open.key : null;
  const show = (key?: PanelKey) => setOpen(key ? { key, path: pathname } : null);

  return (
    <>
      <header
        className="site-header"
        data-open={active ? '' : undefined}
        onMouseLeave={() => show()}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) show();
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') show();
        }}
      >
        <div className="site-header-row">
          <div className="site-header-left">
            <nav aria-label="Main" className="site-header-nav hidden lg:block">
              <ul>
                {LINKS.map((l) => (
                  <li key={l.label} onMouseEnter={() => show(l.panel)}>
                    <Link
                      href={l.href}
                      onFocus={() => show(l.panel)}
                      data-active={l.panel && l.panel === active ? '' : undefined}
                      aria-controls={l.panel ? `header-panel-${l.panel}` : undefined}
                      aria-expanded={l.panel ? l.panel === active : undefined}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {/* Below lg the links don't fit beside the centred logo, so
                "Menu" opens the full menu. */}
            <button onClick={onOpenMenu} className="site-header-menu lg:hidden">
              Menu
            </button>
          </div>

          <Link
            href="/"
            aria-label="The Big Art Calendar — home"
            className="site-header-logo"
            onMouseEnter={() => show()}
          >
            <Image src="/header/logo.svg" alt="" width={163} height={56} priority />
          </Link>

          <div className="site-header-right" onMouseEnter={() => show()}>
            <Link
              href="/waiting-list"
              aria-current={pathname === '/waiting-list' ? 'page' : undefined}
              className="site-header-cta"
            >
              Join
            </Link>
          </div>
        </div>

        {/* Panels stay in the HTML (hidden until opened), so their links are
            crawlable from every page. `data-nosnippet` keeps Google from using
            their blurbs as the search snippet for whatever page they sit on. */}
        {(Object.keys(PANELS) as PanelKey[]).map((key) => {
          const p = PANELS[key];
          return (
            <section
              key={key}
              id={`header-panel-${key}`}
              aria-label={p.label}
              className="site-header-panel"
              hidden={active !== key}
              data-nosnippet
            >
              <div className="site-header-panel-intro">
                <p>{p.blurb}</p>
                <Link href={p.moreHref} className="site-header-panel-more">
                  {p.more} →
                </Link>
              </div>
              <div className="site-header-panel-cards">
                {menu[key].map((card) => (
                  <Card key={card.href} card={card} />
                ))}
              </div>
            </section>
          );
        })}
      </header>
      <div aria-hidden className="site-header-spacer" />
    </>
  );
}

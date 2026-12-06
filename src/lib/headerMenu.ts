import type { ArtEvent } from '@/types';
import { getCurrentEvents, todayISO } from '@/lib/events';
import { listPlaces, categoryLabel } from '@/lib/places';
import { eventKindLine, eventVenueLine } from '@/lib/eventLabels';
import { formatDateShort } from '@/lib/format';
import { eventSlug } from '@/lib/slug';
import { SITE_DEFAULT_IMAGE } from '@/lib/organiser-images';

// Preview cards for the header's drop-down panels (Figma "Menu" 526:12063):
// three per panel, built on the server in the root layout and passed to the
// client header as plain data. See docs/design/style.md → Layout.

export interface MenuCard {
  /** Event cards (526:12019) and place cards (526:12064) differ in chip
   *  colour, title size and line order. */
  kind: 'event' | 'place';
  href: string;
  title: string;
  /** Small chip at the top: "Workshop · Ceramics · €35" on events (olive
   *  tag), the category on places (white tag). */
  chip?: string;
  /** Grey line between the chip and the title: the event's date · time. */
  above?: string;
  /** Right of the chip: "3 upcoming events" on space cards. */
  aside?: string;
  /** Spaces and shops: a photo under the title. */
  image?: string;
  /** Grey meta lines under the title. */
  lines: string[];
}

export interface HeaderMenu {
  calendar: MenuCard[];
  /** Spaces and shops together: two art spaces, then one shop. */
  places: MenuCard[];
}

export const EMPTY_MENU: HeaderMenu = { calendar: [], places: [] };

const COUNT = 3;
/** Of the Places panel's three cards, how many are shops (the rest are spaces). */
const SHOP_COUNT = 1;

/** Place ids shown first among the Places panel's shops, in this order (operator's picks). */
const PINNED_SHOPS = ['o-momento'];

function placeLine(city?: string | null, country?: string | null): string {
  return [city, country].filter(Boolean).join(', ');
}

function eventCard(e: ArtEvent): MenuCard {
  return {
    kind: 'event',
    href: `/events/${eventSlug(e)}`,
    title: e.title,
    chip: eventKindLine(e),
    above: `${formatDateShort(e.date)}${e.startTime ? ` · ${e.startTime}` : ''}`,
    lines: [eventVenueLine(e)],
  };
}

/** The next events to start (one date per title), and the busiest art places
 *  with a photo followed by an art shop. */
export async function getHeaderMenu(): Promise<HeaderMenu> {
  const today = todayISO();
  const [current, places] = await Promise.all([getCurrentEvents(), listPlaces()]);

  const seen = new Set<string>();
  const upcoming = current
    .filter((e) => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date) || (a.startTime ?? '').localeCompare(b.startTime ?? ''))
    .filter((e) => !seen.has(e.title) && !!seen.add(e.title))
    .slice(0, COUNT);

  const busiest = [...places].sort(
    (a, b) => b.upcomingCount - a.upcomingCount || a.place.name.localeCompare(b.place.name),
  );
  // Pinned shops, then shops with a photo (Figma 415:3292); any without fall
  // back to the site image. Spaces fill the panel's other cards.
  const pin = (id: string) => {
    const i = PINNED_SHOPS.indexOf(id);
    return i === -1 ? PINNED_SHOPS.length : i;
  };
  const shops = busiest
    .filter((p) => p.place.category === 'shop')
    .sort(
      (a, b) =>
        pin(a.place.id) - pin(b.place.id) || Number(!!b.place.imageUrl) - Number(!!a.place.imageUrl),
    )
    .slice(0, SHOP_COUNT);
  const spaces = busiest
    .filter((p) => p.place.category !== 'shop' && p.place.imageUrl)
    .slice(0, COUNT - shops.length);

  return {
    calendar: upcoming.map(eventCard),
    places: [
      ...spaces.map(({ place, upcomingCount }): MenuCard => ({
        kind: 'place',
        href: `/places/${place.slug}`,
        title: place.name,
        chip: categoryLabel(place.category),
        aside: upcomingCount > 0 ? `${upcomingCount} upcoming event${upcomingCount === 1 ? '' : 's'}` : undefined,
        image: place.imageUrl ?? undefined,
        lines: [placeLine(place.city, place.country)].filter(Boolean),
      })),
      ...shops.map(({ place }): MenuCard => ({
        kind: 'place',
        href: `/places/${place.slug}`,
        title: place.name,
        chip: categoryLabel(place.category),
        image: place.imageUrl ?? SITE_DEFAULT_IMAGE,
        lines: [placeLine(place.city, place.country)].filter(Boolean),
      })),
    ],
  };
}

import type { ArtEvent } from '@/types';
import { matchesMediums } from '@/lib/medium';

/** The calendar mediums behind the homepage's Workshops and Drawing tiles:
 *  each tile links to /calendar?medium=… with these chips on, and its count is
 *  the current events those chips show. */
export const WORKSHOP_TILE_MEDIUMS = ['ceramics', 'printmaking', 'painting'] as const;
export const DRAWING_TILE_MEDIUMS = ['drawing'] as const;

export const calendarMediumHref = (mediums: readonly string[]) => `/calendar?medium=${mediums.join(',')}`;

/** Live numbers for the homepage's tiles and hero (Figma 483:5268). `events`
 *  are the current (not finished) events; `shops` the number of art shops. */
export type HomeTileCounts = {
  /** Events in WORKSHOP_TILE_MEDIUMS. */
  workshops: number;
  /** Events in DRAWING_TILE_MEDIUMS. */
  drawing: number;
  fairsAndShops: number;
  /** Every upcoming event of type workshop, whatever its medium (the hero's
   *  "850+ workshops in Portugal" line). */
  allWorkshops: number;
};

/** "850+" style for the hero: exact under 20, else rounded down to the ten. */
export function roundedCount(n: number): string {
  return n < 20 ? String(n) : `${Math.floor(n / 10) * 10}+`;
}

export function homeTileCounts(events: ArtEvent[], shops: number): HomeTileCounts {
  let workshops = 0;
  let drawing = 0;
  let fairs = 0;
  let allWorkshops = 0;
  for (const e of events) {
    if (e.type === 'workshop') allWorkshops++;
    if (matchesMediums(e, WORKSHOP_TILE_MEDIUMS)) workshops++;
    if (matchesMediums(e, DRAWING_TILE_MEDIUMS)) drawing++;
    if (e.type === 'fair' || e.type === 'auction') fairs++;
  }
  return { workshops, drawing, fairsAndShops: fairs + shops, allWorkshops };
}

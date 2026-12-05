import type { ArtEvent } from '@/types';

/** Titles that mean a drop-in drawing session rather than a general workshop:
 *  life drawing, sketch clubs, urban sketching (English and Portuguese). */
const DRAWING = /\b(drawing|sketch\w*|desenho|croquis|modelo vivo)\b/i;

export function isDrawingEvent(e: ArtEvent): boolean {
  return e.type !== 'gallery' && DRAWING.test(e.title);
}

/** Live numbers for the homepage's three tiles (Figma 450:3312). `events` are
 *  the current (not finished) events; `shops` the number of art shops. */
export type HomeTileCounts = {
  workshops: number;
  drawing: number;
  /** First day a drawing session runs (an ongoing one counts as today). */
  nextDrawingDate: string | null;
  fairsAndShops: number;
  /** Every upcoming event of type workshop, whatever its tile (the hero's
   *  "850+ workshops in Portugal" line). */
  allWorkshops: number;
};

/** "850+" style for the hero: exact under 20, else rounded down to the ten. */
export function roundedCount(n: number): string {
  return n < 20 ? String(n) : `${Math.floor(n / 10) * 10}+`;
}

export function homeTileCounts(events: ArtEvent[], shops: number, today: string): HomeTileCounts {
  let workshops = 0;
  let drawing = 0;
  let fairs = 0;
  let allWorkshops = 0;
  let nextDrawingDate: string | null = null;
  for (const e of events) {
    if (e.type === 'workshop') allWorkshops++;
    if (isDrawingEvent(e)) {
      drawing++;
      const day = e.date < today ? today : e.date;
      if (!nextDrawingDate || day < nextDrawingDate) nextDrawingDate = day;
    } else if (e.type === 'workshop') {
      workshops++;
    } else if (e.type === 'fair' || e.type === 'auction') {
      fairs++;
    }
  }
  return { workshops, drawing, nextDrawingDate, fairsAndShops: fairs + shops, allWorkshops };
}

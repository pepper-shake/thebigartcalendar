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
};

export function homeTileCounts(events: ArtEvent[], shops: number, today: string): HomeTileCounts {
  let workshops = 0;
  let drawing = 0;
  let fairs = 0;
  let nextDrawingDate: string | null = null;
  for (const e of events) {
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
  return { workshops, drawing, nextDrawingDate, fairsAndShops: fairs + shops };
}

import type { ArtEvent } from '@/types';
import { eventTypeColors } from '@/components/calendar/EventTypeBadge';
import { mediumLabel, mediumOf } from '@/lib/medium';

/** "Workshop · Ceramics · €35": type, medium, price (whichever are known). */
export function eventKindLine(event: ArtEvent): string {
  const typeLabel = eventTypeColors[event.type]?.label ?? event.type;
  return [typeLabel, mediumLabel(mediumOf(event)), event.price].filter(Boolean).join(' · ');
}

/** "Studio Barro, Lisbon", or "Lisbon, Portugal" when there's no venue. */
export function eventVenueLine(event: ArtEvent): string {
  if (!event.venue) {
    const parts = [event.city, event.country].filter(Boolean);
    return parts.length ? parts.join(', ') : 'Virtual';
  }
  return event.city && !event.venue.includes(event.city) ? `${event.venue}, ${event.city}` : event.venue;
}

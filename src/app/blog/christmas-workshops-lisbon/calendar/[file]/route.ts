import { allSessions, findSession, sessionIcs } from '@/components/blog/christmas-workshops/workshops';
import { absoluteUrl } from '@/lib/site';

// One .ics per workshop session, built at deploy time, e.g.
// /blog/christmas-workshops-lisbon/calendar/<event-slug>.ics. Served from a
// real URL as text/calendar so iPhones show "Add to Calendar" and desktop
// calendars import it (a data: link only downloads a file).
export const dynamicParams = false;

export function generateStaticParams() {
  return allSessions().map(({ session }) => ({ file: `${session.slug}.ics` }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params;
  const found = file.endsWith('.ics') ? findSession(file.slice(0, -4)) : undefined;
  if (!found) return new Response('Not found', { status: 404 });
  const body = sessionIcs(found.workshop, found.session, absoluteUrl(`/events/${found.session.slug}`));
  return new Response(body, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `inline; filename="${file}"`,
      'Cache-Control': 'public, max-age=3600',
    },
  });
}

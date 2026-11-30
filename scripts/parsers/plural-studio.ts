import { makeId, upsertEvents } from '../lib/upsert';
import { listing, type Listing } from '../lib/stale';
import { topicTags } from '../lib/tags';
import type { NewEvent } from '../../src/db/schema';

const BASE = 'https://www.pluralstudio.co';

// Plural Studio is a leather-craft workshop studio in Lisbon (leather journals,
// bag charms & holders). Its site is Wix with Wix Events: the homepage embeds the
// full event list as JSON ("appsWarmupData" → events), with exact start/end
// times, location, description and image, so we build events deterministically —
// no LLM. Some sessions run off-site (e.g. Kube Coworking); the venue comes from
// each event's own location.
//
// Wix sits behind Cloudflare: curl gets a challenge page, Node's fetch does not.
//
// Each session is its own Wix event, titled with its time ("leather journal
// workshop 𝜗ৎ 11:00 AM"). We strip the time + decoration and collapse sessions of
// the same workshop on the same day into one event (earliest start), listing the
// other session times in the description, so the calendar isn't flooded.

interface WixEvent {
  id: string;
  title: string;
  description: string;
  slug: string;
  mainImage?: { url: string };
  location: {
    name: string;
    address: string;
    fullAddress?: { city?: string };
  };
  scheduling: {
    config: { startDate: string; endDate: string; timeZoneId: string };
  };
  registration?: { status?: number };
}

/** "leather journal workshop 𝜗ৎ 11:00 AM" → "Leather journal workshop" */
function cleanTitle(raw: string): string {
  const t = raw
    .replace(/\d{1,2}:\d{2}\s*(AM|PM)?\s*$/i, '')
    // Keep Latin text only — the titles carry decorative glyphs from other
    // scripts (𝜗ৎ, ꩜) that \p{L} would let through.
    .replace(/[^\p{Script=Latin}\p{N}&'’ -]+/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
}

/** Wall-clock date + time of an ISO instant in the event's own time zone. */
function local(iso: string, timeZone: string): { date: string; time: string } {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(new Date(iso))
      .map((p) => [p.type, p.value]),
  );
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour}:${parts.minute}` };
}

/** The JSON array that starts at `start` (balanced-bracket walk). */
function jsonArrayAt(html: string, start: number): unknown[] {
  let depth = 0;
  let inString = false;
  for (let i = start; i < html.length; i++) {
    const c = html[i];
    if (inString) {
      if (c === '\\') i++;
      else if (c === '"') inString = false;
    } else if (c === '"') inString = true;
    else if (c === '[' || c === '{') depth++;
    else if (c === ']' || c === '}') {
      depth--;
      if (depth === 0) return JSON.parse(html.slice(start, i + 1)) as unknown[];
    }
  }
  return [];
}

/** Every Wix Events list in the homepage's warmup data. The page has more than
 * one events widget (the list and the calendar), each holding part of the
 * schedule, so read them all and dedupe by event id. */
function findEvents(html: string): WixEvent[] {
  const key = '"events":{"events":';
  const byId = new Map<string, WixEvent>();
  for (let at = html.indexOf(key); at !== -1; at = html.indexOf(key, at + 1)) {
    for (const ev of jsonArrayAt(html, at + key.length) as WixEvent[]) byId.set(ev.id, ev);
  }
  return [...byId.values()];
}

export async function collect(): Promise<NewEvent[]> {
  const res = await fetch(`${BASE}/`, {
    headers: {
      'user-agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      'accept-language': 'en-US,en;q=0.9',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const wixEvents = findEvents(await res.text());
  if (wixEvents.length === 0) throw new Error('No Wix events data found on the homepage');

  const today = new Date().toISOString().split('T')[0];

  interface Session {
    ev: WixEvent;
    title: string;
    date: string;
    start: string;
    end: string;
  }
  const byDay = new Map<string, Session[]>();
  for (const ev of wixEvents) {
    const { startDate, endDate, timeZoneId } = ev.scheduling.config;
    const s = local(startDate, timeZoneId);
    if (s.date < today) continue;
    const title = cleanTitle(ev.title);
    const session = { ev, title, date: s.date, start: s.time, end: local(endDate, timeZoneId).time };
    const key = `${title}|${s.date}`;
    byDay.set(key, [...(byDay.get(key) ?? []), session]);
  }

  const events: NewEvent[] = [];
  for (const sessions of byDay.values()) {
    sessions.sort((a, b) => a.start.localeCompare(b.start));
    const first = sessions[0];
    const { ev } = first;
    const venueName = ev.location.name.split('|')[0].trim();
    const isHome = /plural/i.test(venueName);
    const more =
      sessions.length > 1 ? `\n\nSessions this day: ${sessions.map((s) => `${s.start}–${s.end}`).join(', ')}.` : '';
    const sourceUrl = `${BASE}/event-details/${ev.slug}`;

    events.push({
      // Keyed on the clean title + date so the merged event keeps its id no
      // matter which session's slug comes first.
      id: makeId(BASE, first.title, first.date),
      title: first.title,
      type: 'workshop',
      startDate: first.date,
      endDate: null,
      startTime: first.start,
      endTime: sessions.length > 1 ? sessions.at(-1)!.end : first.end,
      venue: isHome ? 'Plural Studio' : venueName,
      city: 'Lisbon',
      country: 'Portugal',
      address: ev.location.address.replace(/, Portugal$/, ''),
      organiserName: 'Plural Studio',
      organiserUrl: BASE,
      description: ev.description.trim() + more,
      imageUrl: ev.mainImage?.url ?? null,
      ticketsUrl: sourceUrl,
      price: null,
      tags: [...new Set(['leather', ...topicTags(first.title, ev.description)])].slice(0, 4),
      sourceUrl,
      sourceName: 'Plural Studio',
      externalId: ev.slug,
      scrapedAt: new Date(),
    });
  }
  return events;
}

export async function run(): Promise<Listing> {
  const events = await collect();
  console.log(`[Plural Studio] ${events.length} upcoming workshop day(s) found`);
  await upsertEvents(events);
  return listing('Plural Studio', events);
}

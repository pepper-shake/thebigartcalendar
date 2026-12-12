import { makeId, upsertEvents } from '../lib/upsert';
import { listing, type Listing } from '../lib/stale';
import { topicTags } from '../lib/tags';
import type { NewEvent } from '../../src/db/schema';

const BASE = 'https://www.niamhlisbon.com';
const SHOP = 'ujj06u-ud.myshopify.com';
const VENUE = 'Niamh Lisbon';
const ADDRESS = 'Rua da Senhora do Monte 5C, 1170-358 Lisboa';

// Niamh is a soy-candle studio in Graça, Lisbon. Its workshops are Shopify
// products (tagged "Workshops") with a single default variant, so the Shopify
// data has no dates. Sessions are booked through the Servicify booking app,
// which publishes a public JSON availability feed per product (linked from the
// product page's JSON-LD as "Open booking times"): every open date with its
// bookable start times and spots left, ~2 months ahead. So no LLM: one event per
// open session, built directly. A session that sells out drops out of the feed
// and the stale sweep hides it (run() returns a Listing).
//
// The feed's timezone is Europe/London, which has the same offset as Lisbon all
// year, so its wall-clock times are used as they are.

interface ShopifyProduct {
  id: number;
  title: string;
  handle: string;
  body_html: string;
  tags: string[];
  variants: { price: string }[];
  images: { src: string }[];
}

interface Availability {
  timezone: string;
  services: {
    durationMinutes: number;
    dates: { date: string; times: { time: string; spotsLeft: number }[] }[];
  }[];
}

function addMinutes(hhmm: string, minutes: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const t = h * 60 + m + minutes;
  return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
}

/** Shopify body HTML → plain paragraphs. */
function plainText(html: string): string {
  return html
    .replace(/<\/(p|li|h\d)>/g, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .join('\n\n');
}

export async function collect(): Promise<{ events: NewEvent[]; skipped: string[] }> {
  const res = await fetch(`${BASE}/products.json?limit=250`);
  if (!res.ok) throw new Error(`products.json HTTP ${res.status}`);
  const { products } = (await res.json()) as { products: ShopifyProduct[] };
  const workshops = products.filter((p) => p.tags.some((t) => /^workshops?$/i.test(t)));
  if (!workshops.length) throw new Error('no products tagged "Workshops"');

  const today = new Date().toISOString().split('T')[0];
  const events: NewEvent[] = [];
  const skipped: string[] = products.length >= 250 ? ['products.json page full (250)'] : [];

  for (const p of workshops) {
    const r = await fetch(`https://app.getservicify.com/api/agent/availability/${SHOP}/${p.id}/${p.handle}`);
    if (!r.ok) {
      skipped.push(`${p.handle}: availability HTTP ${r.status}`);
      continue;
    }
    const feed = (await r.json()) as Availability;
    if (feed.timezone !== 'Europe/London' && feed.timezone !== 'Europe/Lisbon') {
      skipped.push(`${p.handle}: unexpected timezone ${feed.timezone}`);
      continue;
    }

    const sourceUrl = `${BASE}/products/${p.handle}`;
    const description = plainText(p.body_html);
    const price = p.variants[0] ? `€${Math.round(Number(p.variants[0].price))}` : null;
    // "fragrance" (choosing the candle's scent) isn't a perfume class, and the
    // body's Christmas paragraph shouldn't tag January sessions #christmas.
    const tags = topicTags(p.title, description).filter((t) => t !== 'perfume');

    for (const service of feed.services) {
      for (const day of service.dates) {
        if (day.date < today) continue;
        for (const slot of day.times) {
          if (slot.spotsLeft <= 0) continue;
          events.push({
            // Keyed on the handle, not the title, so a retitled product keeps its ids.
            id: makeId(sourceUrl, p.handle, `${day.date} ${slot.time}`),
            title: p.title,
            type: 'workshop',
            startDate: day.date,
            endDate: null,
            startTime: slot.time,
            endTime: addMinutes(slot.time, service.durationMinutes),
            venue: VENUE,
            city: 'Lisbon',
            country: 'Portugal',
            address: ADDRESS,
            organiserName: VENUE,
            organiserUrl: `${BASE}/`,
            description,
            imageUrl: p.images[0]?.src ?? null,
            ticketsUrl: sourceUrl,
            price,
            tags: day.date.slice(5, 7) === '12' ? tags : tags.filter((t) => t !== 'christmas'),
            sourceUrl,
            sourceName: VENUE,
            externalId: `servicify:${p.id}:${day.date}T${slot.time}`,
            scrapedAt: new Date(),
          });
        }
      }
    }
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
  return { events, skipped };
}

export async function run(): Promise<Listing> {
  const { events, skipped } = await collect();
  console.log(`[Niamh Lisbon] ${events.length} open workshop session(s) found`);
  await upsertEvents(events);
  return listing(VENUE, events, skipped);
}

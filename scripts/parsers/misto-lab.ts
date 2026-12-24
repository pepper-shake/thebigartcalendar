import { extractEventsFromHtml, stripHtml } from '../lib/extract';
import { makeId, upsertEvents } from '../lib/upsert';
import type { NewEvent } from '../../src/db/schema';

const BASE = 'https://mistolab.com';

// Misto Lab is a Lisbon design brand that makes objects from discarded
// materials and runs craft workshops (paper pulp, Tetra Pak printmaking…) at its
// studio. Workshops are Shopify products in the "workshops" collection; the date,
// time and place exist only as Portuguese free text in each description
// ("5 de Dezembro 3h // 10h - 13h Rua da Lapa 38, Lisboa"), so the combined
// product text goes to Claude in one call (mirrors salted-books.ts). The gift
// voucher ("Vale") isn't an event and is skipped.
//
// Shopify sits behind Cloudflare: curl gets a challenge page, Node's fetch does not.
const EXCLUDE = /\bvale\b|gift card/i;

interface ShopifyProduct {
  handle: string;
  title: string;
  body_html: string | null;
  published_at: string | null;
  images: { src: string }[];
  variants: { title: string; price: string; available: boolean }[];
}

export async function collect(): Promise<NewEvent[]> {
  const res = await fetch(`${BASE}/collections/workshops/products.json?limit=250`, {
    headers: {
      'user-agent':
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { products } = (await res.json()) as { products: ShopifyProduct[] };
  const workshops = products.filter((p) => !EXCLUDE.test(p.title));

  if (workshops.length === 0) {
    console.log('[Misto Lab] No workshop products found');
    return [];
  }
  console.log(`[Misto Lab] ${workshops.length} workshop product(s) — extracting…`);

  const pages = workshops.map((p) => ({
    url: `${BASE}/products/${p.handle}`,
    imageUrl: p.images[0]?.src.split('?')[0] ?? null,
    text: [
      `Title: ${p.title}`,
      // Settles the year of dates written without one.
      p.published_at ? `Page published: ${p.published_at.slice(0, 10)}` : '',
      `Price: €${p.variants[0]?.price}`,
      p.variants.some((v) => v.available) ? '' : 'Status: sold out',
      stripHtml(p.body_html ?? ''),
    ]
      .filter(Boolean)
      .join('\n'),
  }));

  const combined = pages.map((p) => `[URL: ${p.url}]\n${p.text}`).join('\n\n---\n\n');

  const events = await extractEventsFromHtml(
    combined,
    {
      sourceName: 'Misto Lab',
      defaultCity: 'Lisbon',
      defaultCountry: 'Portugal',
      defaultVenue: 'Misto Lab',
      defaultAddress: 'Rua da Lapa 38, Lisboa',
    },
    { pages: pages.map((p) => ({ url: p.url, imageUrl: p.imageUrl })) },
  );

  // Use the product's own title, not the LLM's wording: the dedup id hashes the
  // title, so drift between runs would create duplicate rows (see macs.ts).
  const titles = new Map(workshops.map((p) => [`${BASE}/products/${p.handle}`, p.title]));
  return events.map((e) => {
    const title = titles.get(e.sourceUrl) ?? e.title;
    return { ...e, title, id: makeId(e.sourceUrl, title, e.startDate) };
  });
}

export async function run(): Promise<void> {
  const events = await collect();
  console.log(`[Misto Lab] ${events.length} upcoming event(s) found`);
  await upsertEvents(events);
}

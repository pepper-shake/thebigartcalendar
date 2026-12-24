import Anthropic from '@anthropic-ai/sdk';
import type { NewEvent } from '../../src/db/schema';
import { READER_MODEL, replyText } from './claude';
import { makeId } from './upsert';

export interface SiteContext {
  sourceName: string;
  defaultCity?: string;
  defaultCountry?: string;
  defaultVenue?: string;
  defaultAddress?: string;
  /** The page being scraped. When the LLM returns a sourceUrl that appears
   * nowhere in the input (an invented URL), it falls back to this, so the
   * dedup id stays stable across runs instead of minting a new row daily. */
  listingUrl?: string;
}

/** Normalise a scraped image URL: force https, drop query params (the base
 * URL is the canonical asset — matches the `[IMAGE: …]` convention below). */
function cleanImageUrl(src: string): string {
  const absolute = src.startsWith('//') ? `https:${src}` : src.replace(/^http:\/\//i, 'https://');
  return absolute.split('?')[0];
}

/** The page's Open Graph image (`<meta property="og:image">`), normalised, or
 * null. Read straight from the HTML so it never depends on the LLM correctly
 * transcribing an image URL. */
export function extractOgImage(html: string): string | null {
  const m =
    html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i) ??
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i);
  return m ? cleanImageUrl(m[1]) : null;
}

export function stripHtml(html: string): string {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    // Preserve image URLs inline before stripping tags so Claude can see them
    .replace(/<img\b[^>]*?(?:src|data-src)=["']([^"']+)["'][^>]*>/gi, (_, src) => {
      // Strip Shopify width params — the base URL is the canonical image
      return ` [IMAGE: ${cleanImageUrl(src)}] `;
    })
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/** A real, fetched detail page: its exact URL and (optionally) its og:image.
 * Used to snap the LLM's transcribed sourceUrl/imageUrl back to ground truth. */
export interface SourcePage {
  url: string;
  imageUrl?: string | null;
}

/** Fuzzy key for matching a transcribed URL to a real one: decode percent
 * escapes, lowercase, and drop non-ASCII (emoji) + trailing slashes. The LLM
 * routinely drops emoji from URLs (e.g. a "…workshop🎂" slug), so both sides
 * collapse to the same key and we can recover the real, working URL. */
function urlKey(u: string): string {
  let s = u;
  try {
    s = decodeURIComponent(s);
  } catch {
    // Leave malformed escapes as-is.
  }
  return s
    .toLowerCase()
    .replace(/[^\x00-\x7f]/g, '')
    .replace(/\/+$/, '');
}

/** Find the real page matching an LLM-transcribed sourceUrl: exact key match
 * first, else the longest page whose key is a prefix of (or prefixed by) the
 * transcribed key. */
function matchPage(llmUrl: string, pages: SourcePage[]): SourcePage | null {
  const key = urlKey(llmUrl);
  const exact = pages.find((p) => urlKey(p.url) === key);
  if (exact) return exact;
  const partial = pages
    .filter((p) => {
      const pk = urlKey(p.url);
      return pk.startsWith(key) || key.startsWith(pk);
    })
    .sort((a, b) => urlKey(b.url).length - urlKey(a.url).length);
  return partial[0] ?? null;
}

/** The LLM's sourceUrl if it was actually in the input; otherwise the listing
 * URL (when known). Pages with no per-event links tempt the model into making
 * up a URL — a different one every run (collageclub.london, .co.uk, …) — and
 * since the id hashes the URL, each run inserted a fresh duplicate. */
function groundedUrl(llmUrl: string, input: string, listingUrl?: string): string {
  if (!listingUrl) return llmUrl;
  // Scheme and www. are dropped too: the model flips between them run to run.
  const bare = (u: string) => urlKey(u).replace(/^https?:\/\/(www\.)?/, '');
  const key = bare(llmUrl);
  if (!key || key === bare(listingUrl)) return listingUrl;
  return urlKey(input).includes(key) ? llmUrl : listingUrl;
}

export async function extractEventsFromHtml(
  html: string,
  context: SiteContext,
  { maxChars = 60_000, pages }: { maxChars?: number; pages?: SourcePage[] } = {},
): Promise<NewEvent[]> {
  const anthropic = new Anthropic();
  const today = new Date().toISOString().split('T')[0];
  const weekday = new Date().toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
  const text = stripHtml(html).slice(0, maxChars);

  const response = await anthropic.messages.create({
    model: READER_MODEL,
    output_config: { effort: 'medium' },
    // 4096 was too small for sources with many events — a full JSON array of
    // ~12+ events overflowed it and the truncated response failed to parse.
    // Thinking counts towards the limit too, so leave plenty of headroom.
    max_tokens: 16000,
    system: `You are an event data extractor for an art calendar. Extract upcoming art events from website text and return a JSON array.

Today is ${weekday}, ${today}. Only include events whose end date (or start date if no end date) is on or after today. Skip past events entirely.

Important: if the same event title appears on multiple dates (e.g. a festival listed day-by-day), merge them into ONE entry — use the earliest date as startDate and the latest date as endDate. Only merge dates listed on the same page: when the text has several "[URL: …]" sections, each section is its own event, even if another section has the same title.

Dates without a year: work out the year before deciding whether the event is past. If a weekday is given ("Thursday, May 21"), it must be the year in which that date falls on that weekday; never move a past event to a later year. Without a weekday, if the section has a "Page published" date, it is the first time the date comes round after the page was published. Otherwise use other clues on the page, else the next time that date comes round. If only a month and year are given ("May 2027"), include the event with the first day of that month as startDate.

Check every "[URL: …]" section before answering, so that no upcoming event is left out. Sold-out events count as events.

For each event return an object with these fields:
- title: string, exactly as written on the page (required)
- type: one of "gallery" | "fair" | "workshop" | "performance" | "auction"
- startDate: "YYYY-MM-DD" (required)
- endDate: "YYYY-MM-DD", or null when it is the same day as startDate
- startTime: "HH:MM" 24-hour or null
- endTime: "HH:MM" 24-hour or null
- venue: venue name or null
- city: city name or null
- country: country name or null
- address: street address or null
- description: 1–2 sentence description or null
- imageUrl: absolute image URL or null (only if clearly an event image, not a logo)
- ticketsUrl: booking/tickets URL or null
- price: price string e.g. "€40", "Free", "from £15" or null. "Free" only if the text says so in words; a price of 0 without that means the price isn't shown, so null
- tags: 1–4 lowercase topic tags describing THIS event's medium, craft or audience (e.g. "ceramics", "embroidery", "printmaking", "writing", "kids"), taken from the event's own title and description — not from what the organiser or venue usually does. Never the city or the event type ("lisbon", "workshop", "exhibition"). null if nothing fits
- sourceUrl: URL of the specific event page (or the listing page URL if no individual page exists)

Use these defaults when the value is not found in the text:
city: ${context.defaultCity ?? 'null'}
country: ${context.defaultCountry ?? 'null'}
venue: ${context.defaultVenue ?? 'null'}
address: ${context.defaultAddress ?? 'null'}

Return ONLY valid JSON — a single array, no markdown, no explanation. Return [] if no upcoming events are found.`,
    messages: [
      {
        role: 'user',
        content: text,
      },
    ],
  });

  const raw = replyText(response);

  // Strip any accidental markdown code fences
  const json = raw.replace(/^```(?:json)?\n?/i, '').replace(/\n?```$/, '');

  let drafts: Record<string, unknown>[];
  try {
    const parsed = JSON.parse(json);
    drafts = Array.isArray(parsed) ? parsed : [];
  } catch {
    console.error(`[extract] JSON parse failed. Response snippet: ${raw.slice(0, 300)}`);
    return [];
  }

  return drafts
    .filter((d) => d.title && d.startDate && d.sourceUrl)
    // Enforce the "no past events" rule deterministically — the model is asked
    // to drop past events but occasionally keeps a recently-passed one. Compare
    // the event's end date (or start date) against today; ISO YYYY-MM-DD strings
    // sort lexicographically, so a plain string compare is correct.
    .filter((d) => ((d.endDate as string | null) ?? (d.startDate as string)) >= today)
    .map((d) => {
      // Snap the LLM-transcribed sourceUrl back to the real fetched page URL
      // (LLMs drop emoji / mangle URLs), and prefer that page's og:image over
      // the LLM's image guess. sourceUrl is finalised BEFORE makeId so the
      // dedup id is derived from the correct URL.
      const matched = pages ? matchPage(d.sourceUrl as string, pages) : null;
      const sourceUrl = matched?.url ?? groundedUrl(d.sourceUrl as string, html, context.listingUrl);
      const imageUrl = matched?.imageUrl ?? (d.imageUrl as string | null) ?? null;
      return {
        id: makeId(sourceUrl, d.title as string, d.startDate as string),
        title: d.title as string,
        type: (d.type as NewEvent['type']) ?? 'gallery',
        startDate: d.startDate as string,
        endDate: (d.endDate as string | null) ?? null,
        startTime: (d.startTime as string | null) ?? null,
        endTime: (d.endTime as string | null) ?? null,
        venue: (d.venue as string | null) ?? null,
        city: (d.city as string | null) ?? null,
        country: (d.country as string | null) ?? null,
        address: (d.address as string | null) ?? null,
        description: (d.description as string | null) ?? null,
        imageUrl,
        ticketsUrl: (d.ticketsUrl as string | null) ?? null,
        price: (d.price as string | null) ?? null,
        tags: (d.tags as string[] | null) ?? null,
        sourceUrl,
        sourceName: context.sourceName,
        externalId: null,
        scrapedAt: new Date(),
      };
    });
}

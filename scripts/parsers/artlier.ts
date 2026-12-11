import { makeId, upsertEvents } from '../lib/upsert';
import { listing, type Listing } from '../lib/stale';
import { topicTags } from '../lib/tags';
import type { NewEvent } from '../../src/db/schema';

const BASE = 'https://artlier.pt';
const HEADERS = { 'user-agent': 'Mozilla/5.0' };

// Artlier is a creative-workshop atelier in Lisbon (Campo de Ourique): ceramics,
// pottery wheel, painting, drawing, knitting, crochet, embroidery, furniture
// restoration, papermaking… Its /calendario page is script-rendered, but the
// same workshops are Squarespace store products, and `?format=json` on the store
// (/workshops) lists them all with their variants and stock. Deterministic, no LLM.
//
// Dates come in Portuguese with no year, two ways:
//   - a date variant per session: "12 Dez - 10h-12h", "3 - 17 Dez - 18h30 - 21h"
//     (a multi-week course), "5 + 19 Dez - 10h - 16h30", "16 Fev - 9 Mar - 18h30-21h";
//   - products with a single undated variant list them in the description under
//     "Próximas edições": "Sábado, 5 de Dezembro, 10h - 13h30",
//     "Terça-feira — 3, 10, 17 e 24 de Novembro, 18h - 20h30".
// Each day a session actually meets becomes its own event (a weekly course is
// several events), so the calendar never shows it on days it does not meet;
// consecutive days ("19 - 20 Dez") stay one ranged event. A variant range that
// is neither ("6 - 15 Jul", Tuesdays and Thursdays) takes its days from the
// matching "Próximas edições" line ("… 6, 8, 13 e 15 de Julho") when there is one.
// Sold-out sessions (stock 0) are skipped; vouchers, packs and "x por semana"
// memberships have no date and fall out naturally.

interface SqsVariant {
  attributes: Record<string, string>;
  priceMoney: { value: string };
  salePriceMoney: { value: string };
  onSale: boolean;
  unlimited: boolean;
  qtyInStock: number;
}

interface SqsProduct {
  title: string;
  fullUrl: string;
  urlId: string;
  assetUrl: string | null;
  body?: string;
  /** Gallery images (product detail JSON only). */
  items?: { assetUrl?: string }[];
  variants?: SqsVariant[];
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const pad = (n: number) => String(n).padStart(2, '0');

// A list of days ("3", "14 + 28", "3, 10, 17 e 24", "5 a 26", "19 - 20") + month.
const DAYS_MONTH = /((?:\d{1,2}\s*(?:,|\+|\be\b|\ba\b|-|–|—)\s*)*\d{1,2})\s*(?:de\s+)?(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\.?/gi;
// "10h-12h", "14h30 - 17h", "10h—12h30", "18h30" (start only), "10h12h" (typo).
const TIMES = /(\d{1,2})h(?:(\d{2})(?!h))?(?:\s*[-—–]?\s*(\d{1,2})h(\d{2})?)?/i;
const WEEKDAY = /(?:segunda|terça|terca|quarta|quinta|sexta)(?:-feira)?|sábado|sabado|domingo/gi;

export interface Meeting {
  startDate: string;
  endDate: string | null;
}

export interface Session {
  /** The days the group actually meets — one calendar event each. */
  meetings: Meeting[];
  startTime: string | null;
  endTime: string | null;
}

const RANGE = /^(?:-|–|—|a)$/i;
const addDays = (iso: string, n: number) =>
  new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

/**
 * One session label → the days it meets + times, or null when it names no date.
 * Days joined by "+", "," or "e" are separate meetings ("5 + 19 Dez" = two
 * Saturdays). A dash or "a" joins a range: under a week apart it's consecutive
 * days (one ranged event); a whole number of weeks apart it's a weekly course
 * ("3 - 17 Dez" = 3, 10 and 17 Dec), so the calendar doesn't show it on the
 * days in between; any other span stays one ranged event.
 */
export function parseSession(label: string, today: string): Session | null {
  const hits = [...label.matchAll(DAYS_MONTH)];
  if (!hits.length) return null;

  // Flatten to [day, month, joined-to-previous-by-a-range] in label order.
  const items: { day: number; month: number; range: boolean }[] = [];
  hits.forEach((h, i) => {
    const month = MONTHS.indexOf(h[2].toLowerCase().slice(0, 3)) + 1;
    const prevEnd = i ? hits[i - 1].index! + hits[i - 1][0].length : 0;
    let sep = i ? label.slice(prevEnd, h.index).trim() : '';
    for (const part of h[1].split(/(\d{1,2})/)) {
      if (/^\d+$/.test(part)) {
        items.push({ day: Number(part), month, range: RANGE.test(sep) });
        sep = '';
      } else if (part.trim()) sep = part.trim();
    }
  });

  // No year: a month more than ~2 months behind today's is next year's.
  const thisYear = Number(today.slice(0, 4));
  const thisMonth = Number(today.slice(5, 7));
  let year = items[0].month < thisMonth - 2 ? thisYear + 1 : thisYear;
  const meetings: Meeting[] = [];
  items.forEach((it, i) => {
    if (i && it.month < items[i - 1].month) year++;
    const date = `${year}-${pad(it.month)}-${pad(it.day)}`;
    const last = meetings[meetings.length - 1];
    if (!it.range || !last) {
      meetings.push({ startDate: date, endDate: null });
      return;
    }
    const from = last.endDate ?? last.startDate;
    const gap = daysBetween(from, date);
    if (gap >= 7 && gap % 7 === 0) {
      for (let d = 7; d <= gap; d += 7) meetings.push({ startDate: addDays(from, d), endDate: null });
    } else if (gap > 0) {
      last.endDate = date;
    }
  });

  const tail = hits[hits.length - 1];
  const t = label.slice(tail.index! + tail[0].length).match(TIMES);
  return {
    meetings,
    startTime: t ? `${pad(Number(t[1]))}:${t[2] ?? '00'}` : null,
    endTime: t?.[3] ? `${pad(Number(t[3]))}:${t[4] ?? '00'}` : null,
  };
}

/** The "Próximas edições" lines of a description, one per session. */
export function editionLabels(text: string): string[] {
  const m = text.match(/Pr[óo]ximas edi[çc][õo]es\s*([\s\S]*?)(?:Materia|Pre[çc]o|Formaliza|Inscri|Local|$)/i);
  if (!m) return [];
  // Each session starts with its weekday; without one, the whole block is one.
  const starts = [...m[1].matchAll(WEEKDAY)].map((w) => w.index!);
  if (!starts.length) return [m[1]];
  return starts.map((s, i) => m[1].slice(s, starts[i + 1]));
}

const lastDay = (s: Session) => {
  const m = s.meetings[s.meetings.length - 1];
  return m.endDate ?? m.startDate;
};

/**
 * A variant's span longer than a weekend that isn't weekly ("6 - 15 Jul") hides
 * which days the course meets; use the description's edition with the same
 * first and last day instead, keeping the variant's times.
 */
export function resolveDays(s: Session, editions: Session[]): Session {
  if (!s.meetings.some((m) => m.endDate && daysBetween(m.startDate, m.endDate) > 2)) return s;
  const match = editions.find((e) => e.meetings[0].startDate === s.meetings[0].startDate && lastDay(e) === lastDay(s));
  return match ? { ...s, meetings: match.meetings } : s;
}

/** "Ws Cerâmica" → "Workshop de Cerâmica"; "Ws Especial - …" → "Workshop Especial - …". */
export function cleanTitle(title: string): string {
  const t = title.replace(/\s+/g, ' ').trim();
  const ws = t.match(/^Ws\.?\s+(.*)$/i);
  if (!ws) return t;
  return /^(de|especial)\b/i.test(ws[1]) ? `Workshop ${ws[1]}` : `Workshop de ${ws[1]}`;
}

export function plain(html: string): string {
  return html
    // Squarespace text blocks carry a <script type="application/json"> of
    // highlight settings; drop script/style elements whole, not just their tags.
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<\/(p|div|li|h\d)>|<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .split('\n')
    .map((l) => l.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join('\n');
}

function euro(v: SqsVariant): string {
  const value = Number(v.onSale ? v.salePriceMoney.value : v.priceMoney.value);
  return `€${Number.isInteger(value) ? value : value.toFixed(2)}`;
}

const MONTH_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2026-12-03" → "3 Dec". */
const dayMonth = (iso: string) => `${Number(iso.slice(8))} ${MONTH_EN[Number(iso.slice(5, 7)) - 1]}`;

const soldOut = (v: SqsVariant) => !v.unlimited && v.qtyInStock <= 0;

export async function collect(): Promise<{ events: NewEvent[]; skipped: string[] }> {
  const res = await fetch(`${BASE}/workshops?format=json`, { headers: HEADERS });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const { items } = (await res.json()) as { items: SqsProduct[] };

  const today = new Date().toISOString().split('T')[0];
  const events: NewEvent[] = [];
  const skipped: string[] = [];
  for (const p of items) {
    const variants = p.variants ?? [];
    const dated = variants
      .map((v) => ({ v, s: parseSession(Object.values(v.attributes).join(' '), today) }))
      .filter((x): x is { v: SqsVariant; s: Session } => x.s !== null);
    const undated = variants.length === 1 && !Object.keys(variants[0].attributes).length;
    if (!dated.length && !undated) continue; // vouchers, packs, memberships
    if (undated && soldOut(variants[0])) continue;

    // The list omits descriptions; each product's own JSON has them.
    await new Promise((r) => setTimeout(r, 300));
    const detail = await fetch(`${BASE}${p.fullUrl}?format=json`, { headers: HEADERS });
    if (!detail.ok) {
      skipped.push(p.urlId);
      continue;
    }
    const item = ((await detail.json()) as { item: SqsProduct }).item;
    const body = plain(item.body ?? '');
    // A product with no thumbnail set still gets an assetUrl: a bare folder URL
    // (no filename) that redirects to Squarespace's no-image placeholder. Fall
    // back to the first gallery photo, as Artlier's own page does for og:image.
    const thumb = p.assetUrl && !p.assetUrl.endsWith('/') ? p.assetUrl : null;
    const imageUrl = thumb ?? item.items?.find((g) => g.assetUrl && !g.assetUrl.endsWith('/'))?.assetUrl ?? null;

    const editions = editionLabels(body)
      .map((label) => parseSession(label, today))
      .filter((s): s is Session => s !== null);
    const sessions = undated
      ? editions.map((s) => ({ v: variants[0], s }))
      : dated.filter(({ v }) => !soldOut(v)).map(({ v, s }) => ({ v, s: resolveDays(s, editions) }));

    const title = cleanTitle(p.title);
    const url = `${BASE}${p.fullUrl}`;
    const description = body.split(/\n(?:Pr[óo]ximas edi|Formaliza)/i)[0].trim() || null;
    for (const { v, s } of sessions) {
      // A course already under way can no longer be booked.
      if (s.meetings[0].startDate < today) continue;
      const n = s.meetings.length;
      const course = n > 1 ? `Course of ${n} sessions: ${s.meetings.map((m) => dayMonth(m.startDate)).join(', ')} (booked together).` : null;
      s.meetings.forEach((m, i) => {
        // Two sessions can share a day (morning/afternoon), so the start time is in the key.
        const id = makeId(url, title, `${m.startDate} ${s.startTime ?? ''}`.trim());
        if (events.some((e) => e.id === id)) return;
        events.push({
          id,
          title,
          type: 'workshop',
          startDate: m.startDate,
          endDate: m.endDate,
          startTime: s.startTime,
          endTime: s.endTime,
          venue: 'Artlier',
          city: 'Lisbon',
          country: 'Portugal',
          address: 'Rua Gervásio Lobato 47B, 1350-151 Lisboa',
          organiserName: 'Artlier',
          organiserUrl: BASE,
          description: course ? `Session ${i + 1} of ${n}. ${course}${description ? `\n\n${description}` : ''}` : description,
          imageUrl,
          ticketsUrl: url,
          price: euro(v),
          tags: topicTags(title).length ? topicTags(title) : topicTags(title, description?.slice(0, 300)),
          sourceUrl: url,
          sourceName: 'Artlier',
          externalId: `${p.urlId}:${m.startDate}:${s.startTime ?? ''}`,
          scrapedAt: new Date(),
        });
      });
    }
  }
  return { events, skipped };
}

export async function run(): Promise<Listing> {
  const { events, skipped } = await collect();
  console.log(`[Artlier] ${events.length} upcoming workshop session(s) found`);
  await upsertEvents(events);
  return listing('Artlier', events, skipped);
}

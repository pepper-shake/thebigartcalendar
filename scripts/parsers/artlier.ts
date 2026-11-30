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
// A session spanning several days becomes one event from its first to last day.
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
  variants?: SqsVariant[];
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const pad = (n: number) => String(n).padStart(2, '0');

// A list of days ("3", "14 + 28", "3, 10, 17 e 24", "5 a 26", "19 - 20") + month.
const DAYS_MONTH = /((?:\d{1,2}\s*(?:,|\+|\be\b|\ba\b|-|–|—)\s*)*\d{1,2})\s*(?:de\s+)?(jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[a-zç]*\.?/gi;
// "10h-12h", "14h30 - 17h", "10h—12h30", "18h30" (start only), "10h12h" (typo).
const TIMES = /(\d{1,2})h(?:(\d{2})(?!h))?(?:\s*[-—–]?\s*(\d{1,2})h(\d{2})?)?/i;
const WEEKDAY = /(?:segunda|terça|terca|quarta|quinta|sexta)(?:-feira)?|sábado|sabado|domingo/gi;

export interface Session {
  startDate: string;
  endDate: string | null;
  startTime: string | null;
  endTime: string | null;
}

/** One session label → dates + times, or null when it names no date. */
export function parseSession(label: string, today: string): Session | null {
  const hits = [...label.matchAll(DAYS_MONTH)];
  if (!hits.length) return null;
  const days = (h: RegExpMatchArray) => h[1].match(/\d{1,2}/g)!.map(Number);
  const month = (h: RegExpMatchArray) => MONTHS.indexOf(h[2].toLowerCase().slice(0, 3)) + 1;

  // No year: a month more than ~2 months behind today's is next year's.
  const thisYear = Number(today.slice(0, 4));
  const thisMonth = Number(today.slice(5, 7));
  const first = hits[0];
  const last = hits[hits.length - 1];
  const startMonth = month(first);
  const startYear = startMonth < thisMonth - 2 ? thisYear + 1 : thisYear;
  const startDate = `${startYear}-${pad(startMonth)}-${pad(days(first)[0])}`;
  const endMonth = month(last);
  const endYear = endMonth < startMonth ? startYear + 1 : startYear;
  const endDay = days(last)[days(last).length - 1];
  const end = `${endYear}-${pad(endMonth)}-${pad(endDay)}`;

  const t = label.slice(last.index! + last[0].length).match(TIMES);
  return {
    startDate,
    endDate: end !== startDate ? end : null,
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

/** "Ws Cerâmica" → "Workshop de Cerâmica"; "Ws Especial - …" → "Workshop Especial - …". */
export function cleanTitle(title: string): string {
  const t = title.replace(/\s+/g, ' ').trim();
  const ws = t.match(/^Ws\.?\s+(.*)$/i);
  if (!ws) return t;
  return /^(de|especial)\b/i.test(ws[1]) ? `Workshop ${ws[1]}` : `Workshop de ${ws[1]}`;
}

function plain(html: string): string {
  return html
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
    const body = plain(((await detail.json()) as { item: SqsProduct }).item.body ?? '');

    const sessions = undated
      ? editionLabels(body)
          .map((label) => ({ v: variants[0], s: parseSession(label, today) }))
          .filter((x): x is { v: SqsVariant; s: Session } => x.s !== null)
      : dated.filter(({ v }) => !soldOut(v));

    const title = cleanTitle(p.title);
    const url = `${BASE}${p.fullUrl}`;
    const description = body.split(/\n(?:Pr[óo]ximas edi|Formaliza)/i)[0].trim() || null;
    for (const { v, s } of sessions) {
      if ((s.endDate ?? s.startDate) < today || s.startDate < today) continue;
      events.push({
        // Two sessions can share a day (morning/afternoon), so the start time is in the key.
        id: makeId(url, title, `${s.startDate} ${s.startTime ?? ''}`.trim()),
        title,
        type: 'workshop',
        startDate: s.startDate,
        endDate: s.endDate,
        startTime: s.startTime,
        endTime: s.endTime,
        venue: 'Artlier',
        city: 'Lisbon',
        country: 'Portugal',
        address: 'Rua Gervásio Lobato 47B, 1350-151 Lisboa',
        organiserName: 'Artlier',
        organiserUrl: BASE,
        description,
        imageUrl: p.assetUrl,
        ticketsUrl: url,
        price: euro(v),
        tags: topicTags(title).length ? topicTags(title) : topicTags(title, description?.slice(0, 300)),
        sourceUrl: url,
        sourceName: 'Artlier',
        externalId: `${p.urlId}:${s.startDate}:${s.startTime ?? ''}`,
        scrapedAt: new Date(),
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

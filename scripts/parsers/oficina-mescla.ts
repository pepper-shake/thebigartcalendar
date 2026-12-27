import { makeId, upsertEvents } from '../lib/upsert';
import type { NewEvent } from '../../src/db/schema';

const BASE = 'https://oficinamescla.com';
const AGENDA = `${BASE}/en/agenda-workshops/`;

// Oficina Mescla is a printmaking studio in Porto (screenprinting, etching,
// lithography, linocut, bookbinding). Its calendar page lists months (JANEIRO,
// …) with one poster image per course/workshop, each linking to a detail page
// (/en/linogravura-jan-2027/) that has the dates, times and price as text:
//   "30 JANEIRO SATURDAY 10am – 1pm 45€*"
//   "4 SESSIONS TUESDAYS 6pm – 9pm 120€* … Session #1 — 05 JANEIRO …"
// (Until Dec 2026 the posters weren't linked and Claude read the dates off the
// art.) Titles and descriptions come from the fixed English catalogue below.

interface Offer {
  match: RegExp; // against the detail page's title
  title: string;
  description: string;
  tags: string[];
}

// Order matters: the first match wins, so specific titles come before the
// generic "seri…" course.
const CATALOGUE: Offer[] = [
  {
    match: /j[uú]nior/i,
    title: 'Junior Printmaking Workshop (ages 8–13)',
    description:
      'Printmaking for children aged 8 to 13: scratch a drawing into recycled tetrapak or polypropylene with a drypoint tool, mix colours, then print, sign and number an edition of five prints to take home. Materials included.',
    tags: ['printmaking', 'drypoint', 'kids', 'workshop', 'porto'],
  },
  {
    match: /monotip/i,
    title: 'Monotype Screenprinting Workshop',
    description:
      'Screenprinting workshop on monotypes: paint and draw directly on the screen to pull unique, one-off prints instead of editions. Materials included.',
    tags: ['printmaking', 'screenprinting', 'monotype', 'workshop', 'porto'],
  },
  {
    match: /introdu[cç][aã]o [aà] serigrafia|stencil|intro.*screen/i,
    title: 'Introduction to Screenprinting Workshop',
    description:
      'Three-hour introduction to hand-made screenprinting with cut stencils and colour overlays: prepare and clean a screen, print with a squeegee and take your one-off prints home. No experience needed; materials included.',
    tags: ['printmaking', 'screenprinting', 'workshop', 'porto'],
  },
  {
    match: /seri\s*ter|screenprinting course/i,
    title: 'SeriTerças — Screenprinting Course',
    description:
      'Four Tuesday-evening sessions covering the full screenprinting process: hand-made and digital film positives, emulsion and exposure, registration, printing and cleaning. Level I participants leave with two numbered, signed editions of 35×50 cm prints in 2–3 colours; Level II continues with your own editions. All materials included.',
    tags: ['printmaking', 'screenprinting', 'course', 'porto'],
  },
  {
    match: /calco|etching|gravura em metal/i,
    title: 'CalcoQuartas — Etching Course',
    description:
      'Four Wednesday-evening sessions in chalcography: preparing a zinc plate, drypoint, varnish drawing and acid etching with aquatint, through to printing a numbered, signed edition. All materials included.',
    tags: ['printmaking', 'etching', 'course', 'porto'],
  },
  {
    match: /lito/i,
    title: 'LitoQuintas — Lithography Course',
    description:
      'Four Thursday-evening sessions in stone lithography: preparing the stone, drawing, etching, proofing and printing an edition of ten prints in one or two colours, signed and numbered. All materials included.',
    tags: ['printmaking', 'lithography', 'course', 'porto'],
  },
  {
    match: /lino/i,
    title: 'Linocut Workshop',
    description:
      'Three-hour introduction to relief printing: design, carve and print a linoleum block, learning the gouges, rollers and hand-printing techniques. Take home an edition of five prints in one or two colours. No experience needed; materials included.',
    tags: ['printmaking', 'linocut', 'workshop', 'porto'],
  },
  {
    match: /tetrapak|polipropileno|polypropylene|pl[aá]stic/i,
    title: 'Tetrapak & Polypropylene Printmaking Workshop',
    description:
      'Three-hour introduction to intaglio printmaking on everyday matrices: draw and scratch into recycled tetrapak and polypropylene with drypoint tools, ink them and print on an etching press. No experience needed; materials included.',
    tags: ['printmaking', 'drypoint', 'workshop', 'porto'],
  },
  {
    match: /japon|japanese/i,
    title: 'Japanese Bookbinding Workshop (with Alfaiate do Livro)',
    description:
      'Four-hour introduction to Japanese stab binding with Catarina Azevedo of Alfaiate do Livro: learn the basic method and a more complex stitch pattern, then bind a notebook to take home. Bring your own papers and threads to personalise it if you like.',
    tags: ['bookbinding', 'workshop', 'porto'],
  },
  {
    match: /encaderna|bookbinding/i,
    title: 'Traditional Bookbinding Workshop (with Alfaiate do Livro)',
    description:
      'Four-hour introduction to traditional bookbinding with Catarina Azevedo of Alfaiate do Livro: build a small hardcover pocket notebook from scratch to take home.',
    tags: ['bookbinding', 'workshop', 'porto'],
  },
];

// Portuguese and English month names; the first three letters identify a month.
const MONTHS: Record<string, number> = {
  JAN: 1, FEV: 2, FEB: 2, MAR: 3, ABR: 4, APR: 4, MAI: 5, MAY: 5, JUN: 6,
  JUL: 7, AGO: 8, AUG: 8, SET: 9, SEP: 9, OUT: 10, OCT: 10, NOV: 11, DEZ: 12, DEC: 12,
};
const MONTH_NAME =
  '(?:janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro' +
  '|january|february|march|april|may|june|july|august|september|october|november|december)';

const pad = (n: number) => String(n).padStart(2, '0');

const toText = (html: string) =>
  html
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim();

export interface Poster {
  image: string;
  link: string | null;
}

/**
 * Posters in the calendar (everything from the first month heading to the
 * footer). No month heading at all = an empty calendar, which is fine; a month
 * without a single poster means the layout changed.
 */
export function posters(html: string): Poster[] {
  if (!/agenda|calendar/i.test(toText(html.match(/<h1[\s\S]*?<\/h1>|<title>[\s\S]*?<\/title>/i)?.[0] ?? ''))) {
    throw new Error('Calendar page not recognised (layout changed?)');
  }
  const start = html.search(new RegExp(`<h[1-6][^>]*>\\s*(?:<[^>]+>\\s*)*${MONTH_NAME}\\b`, 'i'));
  if (start === -1) return [];
  const footer = html.indexOf('<footer', start);
  const section = html.slice(start, footer === -1 ? undefined : footer);

  const found = new Map<string, Poster>();
  for (const [figure] of section.matchAll(/<figure\b[\s\S]*?<\/figure>/g)) {
    const src = figure.match(/<img\b[^>]*?\ssrc="([^"?]+)/)?.[1];
    if (!src) continue;
    // Normalise the Jetpack CDN (i0.wp.com/…) to the original URL.
    const image = src.replace(/^https?:\/\/i\d\.wp\.com\//, 'https://');
    const href = figure.match(/<a\b[^>]*?\shref="(https:\/\/oficinamescla\.com\/[^"]+)"/)?.[1] ?? null;
    // A lightbox link points at the image itself, not at a page.
    const link = href && !href.includes('/wp-content/') ? href : null;
    if (!found.has(image)) found.set(image, { image, link });
  }
  if (found.size === 0) throw new Error('Calendar lists a month but no posters (layout changed?)');
  return [...found.values()];
}

export interface Details {
  title: string; // "Linogravura", "Seriterças I"
  dates: string[]; // every session, YYYY-MM-DD
  startTime: string | null;
  endTime: string | null;
  price: string | null;
}

/** Read one course/workshop page; null when it has no title or date. */
export function details(html: string, now = new Date()): Details | null {
  // "Linogravura, JAN 2027 – Oficina Mescla"
  const heading = toText(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? '').replace(/\s+[–-]\s+Oficina Mescla$/i, '');
  const title = heading.replace(/,\s*[A-Za-zç]{3,}\.?\s+\d{4}$/, '').trim();
  const titleYear = Number(heading.match(/\b(20\d{2})$/)?.[1]) || null;

  // The facts sit above "Registration – …"; below it is the sign-up deadline,
  // which must not be read as a session.
  const text = toText(html).split(/\bRegistration\b|\bInscri[cç]/i)[0];
  const dates: string[] = [];
  let year = titleYear;
  let previousMonth = 0;
  for (const m of text.matchAll(new RegExp(`\\b(\\d{1,2})\\s+(${MONTH_NAME})\\b`, 'gi'))) {
    const month = MONTHS[m[2].slice(0, 3).toUpperCase()];
    // No year on the page: a month more than ~2 behind today is next year's.
    year ??= now.getUTCFullYear() + (month < now.getUTCMonth() + 1 - 2 ? 1 : 0);
    if (month < previousMonth) year++; // sessions running from December into January
    previousMonth = month;
    dates.push(`${year}-${pad(month)}-${pad(Number(m[1]))}`);
  }
  if (!title || dates.length === 0) return null;

  // "6pm – 9pm", "9:30am – 1:30pm", "10H00 – 12H30"
  const clock = '(\\d{1,2})(?:[:hH](\\d{2})?)?\\s*(am|pm)?';
  const t = text.match(new RegExp(`\\b${clock}\\s*[–—-]\\s*${clock}(?=\\s)`, 'i'));
  const time = (h: string, min?: string, half?: string) =>
    `${pad(half ? (Number(h) % 12) + (/pm/i.test(half) ? 12 : 0) : Number(h))}:${min ?? '00'}`;

  const price = text.match(/(\d+(?:[.,]\d{2})?)\s*€|€\s*(\d+(?:[.,]\d{2})?)/);
  return {
    title,
    dates,
    startTime: t ? time(t[1], t[2], t[3]) : null,
    endTime: t ? time(t[4], t[5], t[6]) : null,
    price: price ? `€${price[1] ?? price[2]}` : null,
  };
}

async function getHtml(url: string): Promise<string> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

/** Upcoming courses and workshops, without writing anything. */
export async function collect(): Promise<NewEvent[]> {
  const list = posters(await getHtml(AGENDA));
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const events: NewEvent[] = [];
  let read = 0;

  for (const { image, link } of list) {
    if (!link) {
      console.warn(`[Oficina Mescla] poster without a detail page: ${image}, skipping`);
      continue;
    }
    let page: Details | null;
    try {
      page = details(await getHtml(link), now);
    } catch (err) {
      console.warn(`[Oficina Mescla] could not read ${link}:`, err instanceof Error ? err.message : err);
      continue;
    }
    if (!page) {
      console.warn(`[Oficina Mescla] no title/date on ${link}, skipping`);
      continue;
    }
    read++;
    const { title: name, dates, startTime, endTime, price } = page;
    const offer = CATALOGUE.find((o) => o.match.test(name));
    if (!offer) {
      console.warn(`[Oficina Mescla] unknown offer "${name}" (${link}), add it to CATALOGUE; skipping`);
      continue;
    }
    const startDate = dates[0];
    if (startDate < today) continue; // upcoming only (no extract.ts guard here)

    const level = name.match(/\b(I{1,3})$/)?.[1];
    const title = level ? `${offer.title}, Level ${level}` : offer.title;

    // A course is one event on its first session; the sessions are listed.
    let description = offer.description;
    if (dates.length > 1) {
      const sessions = dates.map((d) => `${Number(d.slice(8))}/${Number(d.slice(5, 7))}`).join(', ');
      const hours = startTime && endTime ? `, ${startTime}–${endTime}` : '';
      description = `${dates.length} sessions: ${sessions}${hours}. ${description}`;
    }
    if (level === 'II') description += ' Level II requires having completed Level I.';

    events.push({
      id: makeId(AGENDA, title, startDate),
      title,
      type: 'workshop',
      startDate,
      endDate: null,
      startTime,
      endTime,
      venue: 'Oficina Mescla',
      venueUrl: `${BASE}/`,
      city: 'Porto',
      country: 'Portugal',
      address: 'Pátio do Bolhão 90, Porto',
      organiserName: 'Oficina Mescla',
      organiserUrl: `${BASE}/`,
      description,
      imageUrl: image,
      ticketsUrl: link,
      price: price && dates.length > 1 ? `${price} (${dates.length} sessions)` : price,
      tags: offer.tags,
      sourceUrl: AGENDA,
      sourceName: 'Oficina Mescla',
      externalId: link.split('/').filter(Boolean).pop() ?? null,
      scrapedAt: new Date(),
    });
  }

  // One odd page only warns; none readable means the source needs a fix.
  if (list.length > 0 && read === 0) throw new Error(`None of ${list.length} calendar poster(s) could be read (layout changed?)`);
  console.log(`[Oficina Mescla] ${events.length} upcoming course(s)/workshop(s) from ${list.length} poster(s)`);
  return events;
}

export async function run(): Promise<void> {
  await upsertEvents(await collect());
}

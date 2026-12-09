// The ten workshops in "10 Christmas workshops in Lisbon" (Figma "Blog
// wireframe" 3:55, copy from the local, uncommitted draft
// drafts/christmas-workshops-lisbon.md). Photos
// come from each workshop's event in the database (the first session's), so
// they follow curation; everything else is the post's own copy.

export type Session = {
  /** Event slug on /events/<slug>. */
  slug: string;
  /** ISO date. */
  date: string;
  /** Local start time "HH:MM"; omitted when unknown (all-day in the .ics). */
  time?: string;
};

export type Venue = {
  name: string;
  address: string;
  lat: number;
  lng: number;
};

export type Workshop = {
  title: string;
  /** Short title for the "at a glance" list. */
  shortTitle: string;
  /** Chip text (the craft). */
  type: string;
  venueLine: string;
  venue: Venue;
  dates: string;
  price: string;
  body: string;
  /** First session is the one linked and added to calendars. */
  sessions: Session[];
};

// Coordinates from the `places` table, except Wel Well Cafe (not a place yet;
// geocoded by hand from its address).
const V = {
  welWell: { name: 'Wel Well Cafe', address: 'Rua Marcos Portugal 18A, 1200-258 Lisboa', lat: 38.7157, lng: -9.1531 },
  amazonas: {
    name: 'Amazonas market, 8 Marvila',
    address: 'Praça David Leandro da Silva 8, 1950-064 Lisboa',
    lat: 38.7422845,
    lng: -9.1020918,
  },
  artlier: { name: 'Artlier', address: 'Rua Gervásio Lobato 47B, 1350-151 Lisboa', lat: 38.7161275, lng: -9.1702068 },
  absent: { name: 'Absent', address: 'Rua da Glória 78, 1250-217 Lisboa', lat: 38.7172726, lng: -9.1447215 },
  plural: { name: 'Plural Studio', address: 'Rua Sampaio Bruno 61C, 1350-105 Lisboa', lat: 38.7194029, lng: -9.1697541 },
} satisfies Record<string, Venue>;

export const WORKSHOPS: Workshop[] = [
  {
    title: 'Disco decor & wine: a mirror-mosaic workshop',
    shortTitle: 'Disco decor & wine workshop',
    type: 'Christmas decor',
    venueLine: 'Wel Well Cafe',
    venue: V.welWell,
    dates: 'Sat 12 Dec · 11:00',
    price: '€50 · decor + a glass of wine',
    body: "The Christmas edition of so.sisters.studio's disco decor workshop. Make your own mirror-mosaic decoration (a disco snowman, tree, star or bell) with a glass of wine in hand. A perfect December plan with a friend.",
    sessions: [{ slug: 'disco-decor-wine-christmas-edition-lisbon-c159218a', date: '2026-12-12', time: '11:00' }],
  },
  {
    title: 'Hand-dipped candle making workshop',
    shortTitle: 'Hand-dipped candle making workshop',
    type: 'Candles',
    venueLine: 'Amazonas market, 8 Marvila',
    venue: V.amazonas,
    dates: 'Sat 12 Dec · 11:00, 14:00 or 17:00',
    price: 'See booking page',
    body: 'Hand-dipping is the oldest way to make a candle: dip a wick into warm wax, again and again, and watch it grow layer by layer into a slim taper, plain, twisted or in Christmas colours. There are three sessions at the Amazonas Christmas market, and your candles go home with you for the Christmas table or to wrap as a gift.',
    sessions: [{ slug: 'hand-dipped-candle-workshop-lisbon-58333e16', date: '2026-12-12', time: '11:00' }],
  },
  {
    title: 'Japanese kinusaiga tree ornaments',
    shortTitle: 'Japanese kinusaiga tree ornaments',
    type: 'Ornaments',
    venueLine: 'Amazonas market, 8 Marvila',
    venue: V.amazonas,
    dates: 'Sat 12 Dec · 11:30 or 18:00',
    price: '€10',
    body: "Kinusaiga is a Japanese technique where fabric is pressed into a carved base to make a picture without a single stitch. Use it to make your own tree ornament, which makes a lovely small gift too. At €10, it's the easiest yes on this list.",
    sessions: [
      { slug: 'kinusaiga-workshop-tree-ornaments-lisbon-9efd44f4', date: '2026-12-12', time: '11:30' },
      { slug: 'kinusaiga-workshop-tree-ornaments-lisbon-e581e683', date: '2026-12-12', time: '18:00' },
    ],
  },
  {
    title: 'A creative Christmas with Collage Working Club',
    shortTitle: 'A creative Christmas with Collage Working Club',
    type: 'Collage',
    venueLine: '8 Marvila',
    venue: V.amazonas,
    dates: 'Sat 12 Dec · 16:00',
    price: '€25',
    body: 'Scissors, paper and a table of people making things. Collage Working Club brings its sessions to the Amazonas market for an afternoon of original collages made to give to someone special.',
    sessions: [
      {
        slug: 'collage-working-club-x-amazonas-market-a-creative-christmas-lisbon-7cc78bb7',
        date: '2026-12-12',
        time: '16:00',
      },
    ],
  },
  {
    title: 'Christmas wreath making in Lisbon',
    shortTitle: 'Christmas wreath making in Lisbon',
    type: 'Wreaths',
    venueLine: 'Amazonas market, 8 Marvila',
    venue: V.amazonas,
    dates: 'Sat 12 Dec · 17:30 or Sun 13 Dec · 16:00',
    price: 'See booking page',
    body: 'The most classic Christmas workshop of all: make a wreath for your front door from greenery, ribbons and dried details, and take it home the same day. There are two sessions over the market weekend.',
    sessions: [
      { slug: 'christmas-wreaths-lisbon-c50fd584', date: '2026-12-12', time: '17:30' },
      { slug: 'christmas-wreath-making-lisbon-60b02eee', date: '2026-12-13', time: '16:00' },
    ],
  },
  {
    title: 'Embroidered Christmas ornaments and gift tags',
    shortTitle: 'Embroidered Christmas ornaments and gift tags',
    type: 'Embroidery',
    venueLine: 'Amazonas market, 8 Marvila',
    venue: V.amazonas,
    dates: 'Sun 13 Dec · 11:00 and 14:00',
    price: 'See booking page',
    body: 'Two calm, slow-craft sessions: embroidered gift tags in the morning and hoop ornaments after lunch. No experience needed. Your presents will look as if they came from a tiny atelier.',
    sessions: [
      { slug: 'embroidered-christmas-gift-tags-lisbon-f6b278ce', date: '2026-12-13', time: '11:00' },
      { slug: 'embroidered-christmas-hoop-ornaments-lisbon-20477db9', date: '2026-12-13', time: '14:00' },
    ],
  },
  {
    title: 'Pottery wheel workshop (roda de oleiro)',
    shortTitle: 'Pottery wheel workshop (roda de oleiro)',
    type: 'Ceramics',
    venueLine: 'Artlier',
    venue: V.artlier,
    dates: 'Sun 13 Dec · 10:00 or 14:30',
    price: '€76.50',
    body: "If a handmade mug is on your gift list, start here. Learn the basics of throwing on the wheel, and no experience is needed. Can't make Sunday? Disco Wheel runs 90-minute drop-in ceramic sessions almost daily until 23 Dec (€65).",
    sessions: [
      { slug: 'workshop-de-roda-de-oleiro-lisbon-1babaa65', date: '2026-12-13', time: '10:00' },
      { slug: 'workshop-de-roda-de-oleiro-lisbon-26925d51', date: '2026-12-13', time: '14:30' },
    ],
  },
  {
    title: 'Holiday letters on vintage typewriters',
    shortTitle: 'Holiday letters on vintage typewriters',
    type: 'Letter-writing',
    venueLine: 'Absent',
    venue: V.absent,
    dates: 'Sun 13 Dec · 16:00 or Thu 17 Dec · 19:00',
    price: '€20',
    body: "Some years a text message doesn't cut it. CasaTempo brings restored vintage typewriters for a holiday letter-writing session. On Thursday, Lasting Impression joins with letterpress, so you can print your own cards.",
    sessions: [
      {
        slug: 'who-uses-typewriters-anyway-a-holiday-letter-writing-workshop-lisbon-91398ad6',
        date: '2026-12-13',
        time: '16:00',
      },
      {
        slug: 'typewriters-and-letterpress-a-holiday-letter-writing-workshop-lisbon-18fc75ee',
        date: '2026-12-17',
        time: '19:00',
      },
    ],
  },
  {
    title: 'Modern kintsugi workshop',
    shortTitle: 'Modern kintsugi workshop',
    type: 'Kintsugi',
    venueLine: 'Artlier',
    venue: V.artlier,
    dates: 'Sat 19 Dec · 10:00',
    price: '€66.50',
    body: 'Kintsugi is the Japanese art of mending broken ceramics with gold, so the cracks become the most beautiful part. A quiet, meditative way to end the year, and a meaningful gift.',
    sessions: [{ slug: 'workshop-de-kintsugi-moderno-lisbon-8079fcab', date: '2026-12-19', time: '10:00' }],
  },
  {
    title: 'Christmas leather journal workshop',
    shortTitle: 'Christmas leather journal workshop',
    type: 'Leather',
    venueLine: 'Plural Studio',
    venue: V.plural,
    dates: 'Sun 20 Dec · 10:00',
    price: 'See booking page',
    body: "Make and personalise your own A5 leather journal from scratch, with trinkets, textures and colours of your choice. There's music and drinks, and the mood is relaxed. Give it away, or keep it for your 2027 plans.",
    sessions: [{ slug: 'xmas-leather-journal-workshop-lisbon-4ffee17a', date: '2026-12-20', time: '10:00' }],
  },
];

/** "01" … "10". */
export const workshopNumber = (i: number) => String(i + 1).padStart(2, '0');
export const workshopAnchor = (i: number) => `workshop-${workshopNumber(i)}`;

// ---- Add to calendar -------------------------------------------------------
// Each session is offered as an .ics file served from a real URL (so iPhones
// open "Add to Calendar" and desktop calendars import it) and as a Google
// Calendar link (Android and Google users; Google's app can't open .ics).
// Lengths aren't known, so a session is 2 hours; with no time it's all day.
// Lisbon is on UTC (WET) in December, so the local times are written as UTC.

const POST_PATH = '/blog/christmas-workshops-lisbon';
const SESSION_HOURS = 2;
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** Every session of every workshop, for the static .ics routes. */
export function allSessions(): { workshop: Workshop; session: Session }[] {
  return WORKSHOPS.flatMap((workshop) => workshop.sessions.map((session) => ({ workshop, session })));
}

export function findSession(slug: string) {
  return allSessions().find((x) => x.session.slug === slug);
}

/** Where a session's .ics is served (see app/blog/christmas-workshops-lisbon/calendar). */
export const icsPath = (s: Session) => `${POST_PATH}/calendar/${s.slug}.ics`;

/** "Sat 12 Dec · 11:30" (or "Thu 24 Dec" with no time). */
export function sessionLabel(s: Session): string {
  const d = new Date(`${s.date}T12:00:00Z`);
  const day = `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  return s.time ? `${day} · ${s.time}` : day;
}

/** iCalendar date-times: `YYYYMMDDTHHMMSSZ`, or `YYYYMMDD` dates when all day
 *  (the end date is exclusive, so the next day). */
function sessionTimes(s: Session): { allDay: boolean; start: string; end: string } {
  const compact = (iso: string) => iso.replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  if (!s.time) {
    const next = new Date(`${s.date}T12:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    return { allDay: true, start: s.date.replaceAll('-', ''), end: next.toISOString().slice(0, 10).replaceAll('-', '') };
  }
  const start = new Date(`${s.date}T${s.time}:00Z`);
  const end = new Date(start.getTime() + SESSION_HOURS * 3_600_000);
  return { allDay: false, start: compact(start.toISOString()), end: compact(end.toISOString()) };
}

const where = (w: Workshop) => `${w.venue.name}, ${w.venue.address}`;
const details = (w: Workshop, eventUrl: string) =>
  `${w.body}\n\nPrice: ${w.price}\nDetails and booking: ${eventUrl}`;

/** Text value escaping and 75-octet line folding (RFC 5545 §3.3.11, §3.1). */
const icsText = (v: string) => v.replace(/([\;,])/g, '\\$1').replace(/\r?\n/g, '\\n');
function fold(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let cur = '';
  let len = 0;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (len + n > (parts.length ? 74 : 75)) {
      parts.push(cur);
      cur = '';
      len = 0;
    }
    cur += ch;
    len += n;
  }
  parts.push(cur);
  return parts.join('\r\n ');
}

/** The .ics file for one session. */
export function sessionIcs(w: Workshop, s: Session, eventUrl: string, now = new Date()): string {
  const t = sessionTimes(s);
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//The Big Art Calendar//Blog//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${s.slug}@thebigartcalendar.com`,
    `DTSTAMP:${stamp}`,
    t.allDay ? `DTSTART;VALUE=DATE:${t.start}` : `DTSTART:${t.start}`,
    t.allDay ? `DTEND;VALUE=DATE:${t.end}` : `DTEND:${t.end}`,
    `SUMMARY:${icsText(w.title)}`,
    `LOCATION:${icsText(where(w))}`,
    `DESCRIPTION:${icsText(details(w, eventUrl))}`,
    `URL:${eventUrl}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.map(fold).join('\r\n') + '\r\n';
}

/** Google Calendar's "create event" link, prefilled. */
export function googleCalendarUrl(w: Workshop, s: Session, eventUrl: string): string {
  const t = sessionTimes(s);
  const q = new URLSearchParams({
    action: 'TEMPLATE',
    text: w.title,
    dates: `${t.start}/${t.end}`,
    location: where(w),
    details: details(w, eventUrl),
  });
  return `https://calendar.google.com/calendar/render?${q}`;
}

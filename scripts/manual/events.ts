// Hand-entered events, as reviewable data — for places with no scraper
// (Instagram-only venues, or a few dated sessions on a small site). `npm run events:manual` upserts every entry
// (see docs/product/event-curation.md §Manual events). Past entries can stay:
// the site shows them as past, and re-syncing them is harmless.
//
// Each entry needs a title, type and date; everything else falls back to the
// venue defaults in MANUAL_VENUES (keyed by `venue`).

export interface ManualEvent {
  venue: keyof typeof MANUAL_VENUES;
  title: string;
  type: 'gallery' | 'fair' | 'workshop' | 'performance' | 'auction';
  startDate: string; // YYYY-MM-DD
  endDate?: string;
  startTime?: string; // HH:MM
  endTime?: string;
  description?: string;
  price?: string;
  imageUrl?: string;
  ticketsUrl?: string;
  tags?: string[];
  /** Who runs it, when not the venue (a visiting artist). Defaults to the venue. */
  organiser?: { name: string; url: string };
  /** Times were added after the first sync: keep the id hashed without them, so the row updates instead of duplicating. */
  idWithoutTime?: boolean;
  /** Where the details came from (a post, a poster). A URL here becomes the event's "original source" link; otherwise it's not shown. */
  source?: string;
}

export const MANUAL_VENUES = {
  amazonas: {
    venue: 'Amazonas',
    city: 'Lisbon',
    country: 'Portugal',
    address: '8 Marvila, Praça David Leandro da Silva 8, 1950-064 Lisboa',
    url: 'https://www.instagram.com/amazonas.events/',
    imageUrl: '/venues/amazonas-market-art-weekend.jpg',
    bookingNote: 'Details on Instagram @amazonas.events.',
  },
  'svet-space': {
    venue: 'Svet Space',
    city: 'Porto',
    country: 'Portugal',
    address: 'Praça do Exército Libertador 6, 4250-205 Porto',
    url: 'https://www.instagram.com/svet__space/',
    imageUrl:
      'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/places/svet-space-UX2oKCIU9mJfRHeATtFaXqSQwRXsVr.jpg',
    bookingNote: 'Book via Instagram @svet__space.',
  },
  'eva-le-ceramics': {
    venue: 'Eva Lé Ceramics',
    city: 'Lisbon',
    country: 'Portugal',
    address: 'Rua Laureano de Oliveira 24A, 1885-051 Moscavide',
    url: 'https://www.evaleceramics.com/classes',
    imageUrl:
      'https://images.squarespace-cdn.com/content/v1/618324d3161175414b596c45/7ede22cb-845a-46db-9b28-69ed3dcfb7ca/IMG_0193.JPG',
    bookingNote: 'Book on evaleceramics.com.',
  },
  auake: {
    venue: 'AUAKE',
    city: 'Sintra',
    country: 'Portugal',
    address: 'Rua da Praia da Adraga 26, Almoçageme, 2705-059 Colares',
    url: 'https://www.auake.com/products/handbuilding-classes',
    imageUrl:
      'https://cdn.shopify.com/s/files/1/0551/8334/3786/files/Sans_titre_1.29.1_fb0b811e-b687-48f1-8bf0-a15340c28e13.jpg?v=1778752257',
    bookingNote: 'Book on auake.com; the studio arranges the time slot with you by email.',
  },
  'meia-lua-mercearia': {
    venue: 'Méia-Lua Mercearia',
    city: 'Lisbon',
    country: 'Portugal',
    address: 'Rua das Mercês 71A, 1300-405 Lisboa',
    url: 'https://www.instagram.com/meialuamercearia/',
    imageUrl:
      'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/events/soizic-watercolor-xmas-ornament-photo-qAGSsieidBWDNowXZt79lbQJTW2WMS.jpg',
    bookingNote: 'Details on Instagram @meialuamercearia.',
  },
  prisma: {
    venue: 'Prisma',
    city: 'Lisbon',
    country: 'Portugal',
    address: 'Rua da Palma 268, 1100-089 Lisboa',
    url: 'https://prismalx.com/en',
    imageUrl:
      'https://kryeawwitakaqldwxzpn.supabase.co/storage/v1/object/public/media/event/5ebd75ae-63d4-4f74-8a4d-d0ef90e5f373.webp',
    bookingNote: 'Book on prismalx.com.',
  },
  'hot-cold-club': {
    venue: 'Hot Cold Club',
    city: 'Lisbon',
    country: 'Portugal',
    address: 'Rua da Palmeira 33A, 1200-311 Lisboa',
    url: 'https://www.thehotcoldclub.com/',
    imageUrl:
      'https://static1.squarespace.com/static/65f9874ace655720e990abe8/t/662256232e0dbf1be5d49c90/1759847225535/Hot+Cold+Club_Logo-07menu.png',
    bookingNote: 'Details on Instagram @chaosthecollective.',
  },
  // No place entry (operator, 2026-11-30): a one-off listing, not a venue we track.
  'cam-gulbenkian': {
    venue: 'Centro de Arte Moderna Gulbenkian',
    city: 'Lisbon',
    country: 'Portugal',
    address: 'Rua Marquês de Fronteira 2, 1050-078 Lisboa',
    url: 'https://gulbenkian.pt/cam/',
    imageUrl: 'https://gulbenkian.pt/wp-content/uploads/2026/09/desenhando-lugares-12-x-9.jpg',
    bookingNote: 'Book on gulbenkian.pt.',
  },
  // No place entry (operator, 2026-12-01): only hosts so.sisters.studio's
  // Disco Decor & Wine; the workshop is reached through the cafe.
  'wel-well-cafe': {
    venue: 'Wel Well Cafe',
    city: 'Lisbon',
    country: 'Portugal',
    address: 'Rua Marcos Portugal 18A, 1200-258 Lisboa',
    url: 'https://www.instagram.com/so.sisters.studio/',
    imageUrl:
      'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/events/so-sisters-disco-decor-wine-poster-ccvRNtGhEXvw12agNt7qXXZNKIivsP.jpg',
    bookingNote: 'DM @so.sisters.studio on Instagram to book; enter through Wel Well Cafe.',
  },
} as const;

export const MANUAL_EVENTS: ManualEvent[] = [
  // --- Amazonas, Art Weekend Edition post (2026-10-19).
  {
    venue: 'amazonas',
    title: 'Amazonas Market: Art Weekend Edition',
    type: 'fair',
    startDate: '2026-11-07',
    endDate: '2026-11-08',
    startTime: '12:00',
    endTime: '20:00',
    price: 'Free',
    description:
      'Art weekend edition of the Amazonas market at 8 Marvila: 70+ independent artists, designers and makers presenting original art and prints, ceramics, fashion and jewellery. Workshops all weekend, exhibitions along the 8 Marvila corridor, live performances, and DJs and live music from noon.',
    tags: ['market', 'art', 'design', 'ceramics', 'jewellery'],
    source: 'https://www.instagram.com/p/Der2buBN5u2/',
  },
  // --- Amazonas Linktree, Art Weekend workshops (2026-11-06). Skipped: Drawing
  // Session 7 Nov (Lisbon Drawing Club #189, already scraped), Collage Workshop
  // (Collage Working Club parser), and the sold-out Mood Board 7 Nov and Lost Wax.
  {
    venue: 'amazonas',
    title: 'Arraiolos Embroidery Workshop',
    type: 'workshop',
    startDate: '2026-11-07',
    startTime: '14:00',
    endTime: '17:00',
    price: '€60',
    description:
      'A contemporary take on the traditional Portuguese Arraiolos stitch with A Rendeira, at Amazonas Market. All materials included; take home your piece and what you need to finish it. Limited to 8 people.',
    imageUrl:
      'https://ugc.production.linktr.ee/fe48ccc7-1843-4a65-a805-3f10954b66b8_Arraiolos-EN-1x.png',
    ticketsUrl: 'https://forms.gle/4Fe79GY4cfEpqL9v9',
    tags: ['embroidery', 'textiles'],
    source: 'linktr.ee/amz.amazonas + sign-up page',
  },
  {
    venue: 'amazonas',
    title: 'Make Your Own Charms',
    type: 'workshop',
    startDate: '2026-11-07',
    startTime: '16:00',
    endTime: '18:00',
    price: '€69',
    description:
      'Jewellery workshop with After Hours at Amazonas Market: make five charms using bronze metal clay, enamel colour and semi-precious beads.',
    imageUrl:
      'https://ugc.production.linktr.ee/a2962044-d248-4d06-ae2d-21c829ecf23f_motion-photo-7659414819783442307.webp',
    ticketsUrl: 'https://afterhoursexperiences.com/products/charms-making?variant=61333591327054',
    tags: ['jewellery'],
    source: 'linktr.ee/amz.amazonas + sign-up page',
  },
  {
    venue: 'amazonas',
    title: 'Cyanotype on Paper Workshop',
    type: 'workshop',
    startDate: '2026-11-07',
    startTime: '16:00',
    endTime: '18:00',
    price: '€55.50',
    description:
      'Learn cyanotype step by step at Amazonas Market, from preparing the paper to exposing and developing prints of plants and objects. Take your prints home.',
    imageUrl:
      'https://ugc.production.linktr.ee/ce043b14-9a4a-425e-8638-e4d2fd08deb2_Capture-decran-2026-10-30-a-10.43.58.png',
    ticketsUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSdMuenEh4HhuXfYME2q1M2sMnjmQjk3RXUyXZLywun_IbFxVg/viewform',
    tags: ['cyanotype', 'photography'],
    source: 'linktr.ee/amz.amazonas + sign-up page',
  },
  {
    venue: 'amazonas',
    title: 'Portrait Session',
    type: 'workshop',
    startDate: '2026-11-07',
    startTime: '18:00',
    endTime: '20:00',
    price: '€10',
    description:
      'Lx Atelier joins Amazonas Market for a two-hour portrait drawing session with a life model.',
    imageUrl:
      'https://ugc.production.linktr.ee/c7930c8d-e301-4b6f-a3e6-e30e51fa636c_images--2-.jpeg',
    ticketsUrl: 'https://www.lxatelier.pt/lifedrawing',
    tags: ['drawing', 'portrait'],
    source: 'linktr.ee/amz.amazonas + sign-up page',
  },
  {
    venue: 'amazonas',
    title: 'Cyanotype Workshop',
    type: 'workshop',
    startDate: '2026-11-08',
    startTime: '12:00',
    endTime: '14:00',
    price: '€25',
    description:
      'Cyanotype workshop with photographer Sofia Konstantinidou at Amazonas Market. Bring favourite flat objects to print. Materials included; limited to 12 people.',
    imageUrl:
      'https://ugc.production.linktr.ee/616002a0-af26-46a5-8c5a-1d0ce4396767_wmo2-G5Alt3AIGDzWBgzF07N9h9k4VbKdAS8HOpaS-8.jpeg',
    ticketsUrl: 'https://forms.gle/zaYSJRBBxmqoPacz9',
    tags: ['cyanotype', 'photography'],
    source: 'linktr.ee/amz.amazonas + sign-up page',
  },
  {
    venue: 'amazonas',
    title: 'Watercolour & Bookbinding Workshop',
    type: 'workshop',
    startDate: '2026-11-08',
    startTime: '12:00',
    endTime: '14:30',
    price: '€25',
    description:
      'Meraki workshop at Amazonas Market: paint in watercolour from a floral arrangement, then bind two notebooks with your drawings. From age 10, no experience needed. Materials and a snack included.',
    imageUrl:
      'https://ugc.production.linktr.ee/5ef3d414-02ed-4f51-80fb-30225da9b474_Capture-decran-2026-11-01-a-21.02.24.png',
    ticketsUrl: 'https://docs.google.com/forms/d/e/1FAIpQLSfQKGu7rRw5PR4W8ntJIdlT0ARe7L2TFBFl3Gq8ZFmeo2oA7g/viewform?usp=header',
    tags: ['watercolour', 'bookbinding'],
    source: 'linktr.ee/amz.amazonas + sign-up page',
  },
  {
    venue: 'amazonas',
    title: 'Create Your 2027 Mood Board',
    type: 'workshop',
    startDate: '2026-11-08',
    startTime: '12:30',
    endTime: '14:00',
    price: '€25',
    description:
      'The Ritual Collective at Amazonas Market: turn your intentions for 2027 into images, colours and words on a mood board.',
    imageUrl:
      'https://ugc.production.linktr.ee/65772690-60f5-4ccd-8a60-698314d38b51_d2f2cf22-7972-47c4-be50-6c39cb2a770d.avif',
    ticketsUrl: 'https://luma.com/zo9cv6by',
    tags: ['collage'],
    source: 'linktr.ee/amz.amazonas + sign-up page',
  },
  {
    venue: 'amazonas',
    title: 'Phytography Workshop',
    type: 'workshop',
    startDate: '2026-11-08',
    startTime: '12:30',
    endTime: '14:00',
    price: '€16',
    description:
      'Hands-on botanical photography workshop with Imagerie at Amazonas Market, using plant chemicals to develop images on analogue materials. In Portuguese; English speakers welcome.',
    imageUrl:
      'https://ugc.production.linktr.ee/2b82f6c5-d654-4ff3-864f-a1d30824df60_fitografia-imagerie-02-HlX4mBqsh1jqHkoo.jpeg',
    ticketsUrl: 'https://imageriecasadeimagens.com/phytography-workshop-at-amazonas-market#info',
    tags: ['photography'],
    source: 'linktr.ee/amz.amazonas + sign-up page',
  },
  {
    venue: 'amazonas',
    title: 'Phytography Workshop',
    type: 'workshop',
    startDate: '2026-11-08',
    startTime: '14:30',
    endTime: '16:00',
    price: '€16',
    description:
      'Hands-on botanical photography workshop with Imagerie at Amazonas Market, using plant chemicals to develop images on analogue materials. In Portuguese; English speakers welcome.',
    imageUrl:
      'https://ugc.production.linktr.ee/2b82f6c5-d654-4ff3-864f-a1d30824df60_fitografia-imagerie-02-HlX4mBqsh1jqHkoo.jpeg',
    ticketsUrl: 'https://imageriecasadeimagens.com/phytography-workshop-at-amazonas-market#info',
    tags: ['photography'],
    source: 'linktr.ee/amz.amazonas + sign-up page',
  },
  {
    venue: 'amazonas',
    title: 'Life Drawing Session',
    type: 'workshop',
    startDate: '2026-11-08',
    startTime: '15:00',
    endTime: '17:30',
    price: '€15',
    description:
      'Life drawing at Amazonas Art Weekend with three live models, in short and long poses of 2 to 20 minutes. All levels welcome.',
    imageUrl:
      'https://ugc.production.linktr.ee/bf4c8bd7-b6fa-4eda-aa01-41351bd7fe16_Capture-decran-2026-10-17-a-19.40.59.png',
    ticketsUrl: 'https://forms.gle/axscv9WUc3gfBwdC9',
    tags: ['drawing', 'life-drawing'],
    source: 'linktr.ee/amz.amazonas + sign-up page',
  },
  {
    venue: 'amazonas',
    title: 'Meditative Ink Art',
    type: 'workshop',
    startDate: '2026-11-08',
    startTime: '18:00',
    endTime: '20:00',
    price: '€25',
    description:
      'Workshop with Qian Shi at Amazonas Market combining breathwork, guided meditation and intuitive ink painting.',
    imageUrl:
      'https://ugc.production.linktr.ee/4bfb6af3-8b7e-43ec-a645-d7e8442316cb_d3d82e62-84a1-4510-b1e0-02280aa9a250.avif',
    ticketsUrl: 'https://luma.com/pqduqxak',
    tags: ['painting', 'ink'],
    source: 'linktr.ee/amz.amazonas + sign-up page',
  },
  // Hours from the poster (2026-11-20); the earlier form said "11pm–8pm".
  {
    venue: 'amazonas',
    title: 'Amazonas Christmas Market',
    type: 'fair',
    startDate: '2026-12-12',
    endDate: '2026-12-13',
    startTime: '11:00',
    endTime: '20:00',
    idWithoutTime: true,
    description:
      'Christmas edition of the Amazonas market: all of 8 Marvila becomes a Christmas village with lights, decorations, music and festive food, plus gifts from independent brands and makers, workshops for kids and adults, and a visit from Santa Claus.',
    imageUrl:
      'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/events/amazonas-christmas-market-poster-3b72UgtIEwki8SK4mySu2Xv0q0ggkq.jpg',
    tags: ['market', 'christmas', 'design'],
    source: 'Amazonas pre-registration form (linktr.ee/amz.amazonas); image: poster (operator, 2026-11-20)',
  },
  // --- Kinusaiga workshop by @lncsfsc, Prisma × Amazonas, poster + post
  // (2026-11-20). Two sessions; same day Prisma opens its doors (short film
  // screening + pop-up exhibition of Prisma artists, no times given).
  // The Amazonas Linktree parser also lists both sessions (as "Christmas Tree
  // Ornaments", generic text); those two rows are hidden so these win — the
  // booking links and end times below come from them (2026-12-01).
  ...[
    ['11:30', '13:30', 'https://prismalx.com/en/programme/kinu-saiga-christmas-tree-ornament-workshop'],
    ['18:00', '20:00', 'https://prismalx.com/en/programme/kinu-saiga-christmas-tree-ornament-workshop-u8gg'],
  ].map(
    ([startTime, endTime, ticketsUrl]): ManualEvent => ({
      venue: 'amazonas',
      title: 'Kinusaiga Workshop: Tree Ornaments',
      type: 'workshop',
      startDate: '2026-12-12',
      startTime,
      endTime,
      ticketsUrl,
      price: '€10',
      description:
        'Make your own tree ornaments using kinusaiga, a Japanese textile technique working with fabric and pressure, to create a unique handmade decoration piece and a special gift. A Prisma × Amazonas × @lncsfsc collaboration. The same day, Prisma opens its doors with a short film about the creative community behind the space and a pop-up exhibition of Prisma artists.',
      imageUrl:
        'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/events/lncsfsc-kinusaiga-tree-ornaments-TUajlRjbndRPMzGVgxUiP3BeLaelA8.jpg',
      organiser: { name: 'lncsfsc', url: 'https://www.instagram.com/lncsfsc/' },
      tags: ['textiles', 'christmas', 'crafts'],
      source: 'poster + Instagram post (operator, 2026-11-20)',
    }),
  ),
  // --- Prisma programme page (2026-11-20). Booked through a form on the page.
  {
    venue: 'prisma',
    title: 'Cyanotype Workshop',
    type: 'workshop',
    startDate: '2026-11-28',
    startTime: '14:00',
    endTime: '17:00',
    price: '€20',
    description:
      'Cyanotype printing with sunlight with Macila at Prisma, part of Late Night Creative Sessions for Stray Cats (@lncsfsc). All materials provided; to print your own picture, email it to lncsfsc@gmail.com by the Thursday before. 10 spots.',
    ticketsUrl: 'https://prismalx.com/en/programme/cyanotype-workshop',
    organiser: { name: 'lncsfsc', url: 'https://www.instagram.com/lncsfsc/' },
    tags: ['cyanotype', 'photography', 'printmaking'],
    source: 'https://prismalx.com/en/programme/cyanotype-workshop',
  },
  // --- Svet Space, October 2026 programme poster + operator notes (2026-10-25).
  // Skipped from the poster: ceramic coworking (studio time, not an event) and
  // the Portuguese speaking club (not art).
  {
    venue: 'svet-space',
    title: 'Human Figure Sketching',
    type: 'workshop',
    startDate: '2026-10-25',
    description: 'Human figure sketching session at Svet Space. In English and Portuguese.',
    tags: ['drawing', 'life-drawing'],
    source: 'October events poster',
  },
  ...['2026-10-26', '2026-10-30'].map(
    (startDate): ManualEvent => ({
      venue: 'svet-space',
      title: 'Ceramic Class',
      type: 'workshop',
      startDate,
      description: 'Ceramics class in the Svet Space studio. In Russian and English.',
      tags: ['ceramics'],
      source: 'October events poster',
    }),
  ),
  {
    venue: 'svet-space',
    title: 'Graphic Journal',
    type: 'workshop',
    startDate: '2026-10-29',
    startTime: '18:30',
    endTime: '20:30',
    description: 'Graphic journal evening at Svet Space. In Portuguese and English.',
    tags: ['drawing', 'journaling', 'collage'],
    source: 'October events poster + operator',
  },
  {
    venue: 'svet-space',
    title: 'Decorate Your Ceramics',
    type: 'workshop',
    startDate: '2026-10-31',
    startTime: '17:00',
    endTime: '18:30',
    price: 'from €20 (depends on size)',
    description: 'Decorate your own ceramic piece at Svet Space. Price depends on the size of the piece.',
    tags: ['ceramics', 'painting'],
    source: 'operator',
  },
  {
    venue: 'svet-space',
    title: 'Soap Making',
    type: 'workshop',
    startDate: '2026-11-15',
    startTime: '15:00',
    endTime: '17:00',
    price: '€40',
    description:
      'Make autumn/Christmas-themed cold-process soap from scratch with oils, butters and essential oils, playing with colours and decorating along the way. Take home two soaps you made. In English, ages 14+. Sign up via Instagram @solidshampoobars.',
    imageUrl: 'https://pn4cabqkop1baqwd.public.blob.vercel-storage.com/events/svet-soap-making-Tw5S93BfwkdoH68GjO5Kgd6M2W10th.jpg',
    ticketsUrl: 'https://www.instagram.com/solidshampoobars/',
    tags: ['soap-making', 'crafts'],
    source: 'Instagram post + poster (2026-10-25)',
  },
  // --- Eva Lé Ceramics, dated sessions from the booking shop on
  // evaleceramics.com/classes (2026-10-28). Classes booked first and scheduled
  // afterwards (wheel taster, wheel pack, regular classes) are not events.
  {
    venue: 'eva-le-ceramics',
    title: 'After Work: Paint a Ceramic Piece',
    type: 'workshop',
    startDate: '2026-10-29',
    startTime: '18:00',
    endTime: '20:00',
    price: '€30',
    description:
      'Thursday after-work ceramics session: pick a ready-made ceramic piece and decorate it with colours and patterns. No experience needed; materials and firing included.',
    imageUrl:
      'https://images.squarespace-cdn.com/content/v1/618324d3161175414b596c45/e20e2ffd-7fbb-47ec-a6b5-e21abb8a71d4/IMG_5917.png',
    ticketsUrl: 'https://www.evaleceramics.com/classes/p/0n4nag02tedew56w7irj2rcvhyxpyv-48f4p',
    tags: ['ceramics', 'painting'],
    source: 'evaleceramics.com booking shop',
  },
  {
    venue: 'eva-le-ceramics',
    title: 'After Work: Free Clay Piece',
    type: 'workshop',
    startDate: '2026-11-05',
    startTime: '18:00',
    endTime: '20:00',
    price: '€30',
    description:
      'Thursday after-work ceramics session with no rules or template: make whatever you like in clay. No experience needed; clay, tools, slips and firing included.',
    imageUrl:
      'https://images.squarespace-cdn.com/content/v1/618324d3161175414b596c45/e20e2ffd-7fbb-47ec-a6b5-e21abb8a71d4/IMG_5917.png',
    ticketsUrl: 'https://www.evaleceramics.com/classes/p/0n4nag02tedew56w7irj2rcvhyxpyv-48f4p',
    tags: ['ceramics'],
    source: 'evaleceramics.com booking shop',
  },
  ...['2026-11-14', '2026-11-21'].map(
    (startDate): ManualEvent => ({
      venue: 'eva-le-ceramics',
      title: 'Ceramics & Tea Workshop',
      type: 'workshop',
      startDate,
      startTime: '11:00',
      endTime: '13:30',
      price: '€40',
      description: 'Saturday-morning ceramics workshop with tea at the Eva Lé Ceramics atelier.',
      ticketsUrl: 'https://www.evaleceramics.com/classes/p/workshoop-ceramica-iniciao-anj5d-b2wfc-hcahj',
      tags: ['ceramics'],
      source: 'evaleceramics.com booking shop (operator screenshot)',
    }),
  ),
  // --- AUAKE: the Classic handbuilding workshop runs every weekend, morning
  // and afternoon, but the site gives no session times or dates — these are
  // the weekends through November, added at the operator's request
  // (2026-10-28). Extend with more weekends when these pass.
  ...['2026-10-31', '2026-11-01', '2026-11-07', '2026-11-08', '2026-11-14',
    '2026-11-15', '2026-11-21', '2026-11-22', '2026-11-28', '2026-11-29'].map(
    (startDate): ManualEvent => ({
      venue: 'auake',
      title: 'Weekend Handbuilding Workshop',
      type: 'workshop',
      startDate,
      price: '€45 (€55 with Portuguese natural wines)',
      description:
        'Two-hour beginners pottery class at the AUAKE studio near Adraga Beach, for adults and teens (15+), max 6 people. Learn pinching, coiling and slab building and make up to 3 small pieces, which the studio glazes and fires for collection within 8 weeks. Clay, tools and a coffee, latte or organic tea included. Mornings and afternoons; in English, Portuguese or Spanish.',
      tags: ['ceramics', 'pottery', 'handbuilding'],
      source: 'auake.com handbuilding-classes product page',
    }),
  ),
  // --- Soizic (@by.soizic) at Méia-Lua Mercearia, poster (2026-11-16).
  {
    venue: 'meia-lua-mercearia',
    title: 'Watercolor Workshop: Paint Your Own Xmas Ornament',
    type: 'workshop',
    startDate: '2026-11-28',
    startTime: '10:30',
    endTime: '13:30',
    price: '€35',
    description:
      'Watercolor workshop with Soizic: paint your own Christmas ornament. Limited spots; register via Instagram @by.soizic or WhatsApp +351 916 086 107.',
    ticketsUrl: 'https://www.instagram.com/by.soizic/',
    organiser: { name: 'Soizic', url: 'https://www.bysoizic.com/fine-art-prints-tirages-d-art' },
    tags: ['watercolor', 'painting', 'christmas'],
    source: 'poster (operator, 2026-11-16)',
  },
  // --- Chaos Collective post (2026-11-25).
  {
    venue: 'hot-cold-club',
    title: 'Chaos Market: Festive Edition',
    type: 'fair',
    startDate: '2026-12-13',
    startTime: '13:00',
    endTime: '18:00',
    description:
      'Festive edition of the Chaos Market at Hot Cold Club: vintage collectors and small independent brands selling fashion, jewellery, furniture and more, with drinks and a DJ. A place for Lisbon creatives to meet before the holidays; sauna and cold plunge bookable on site.',
    imageUrl: '/venues/chaos-collective.jpg',
    tags: ['market', 'christmas', 'jewellery'],
    organiser: { name: 'Chaos Collective', url: 'https://www.instagram.com/chaosthecollective/' },
    source: 'https://www.instagram.com/p/DgLWHvro2Q8/',
  },
  // --- Gulbenkian agenda page (operator, 2026-11-30).
  {
    venue: 'cam-gulbenkian',
    title: 'Drawing Places with the CAM Collection',
    type: 'gallery',
    startDate: '2026-11-09',
    endDate: '2027-03-29',
    startTime: '10:10',
    endTime: '17:30',
    price: '€3–€5',
    description:
      'Guided tour (90 min) of the exhibition On Drawing Places, which brings together more than fifty artists from the CAM Collection, 1950s to today, across painting, sculpture, installation, drawing, photography and video, all around the idea of place: delimiting, building, inhabiting and mapping. Mondays, Wednesdays, Thursdays and Fridays, 10:10–17:30, in the Nave and Mezzanine. Booked for groups of 10–25 (secondary schools, universities, senior academies); ages 15+. In Portuguese or English.',
    ticketsUrl: 'https://gulbenkian.pt/en/agenda/drawing-places-with-the-cam-collection/',
    organiser: { name: 'Calouste Gulbenkian Foundation', url: 'https://gulbenkian.pt/en/' },
    tags: ['drawing', 'painting', 'photography'],
    source: 'https://gulbenkian.pt/en/agenda/drawing-places-with-the-cam-collection/',
  },
  // --- so.sisters.studio poster (operator, 2026-12-01).
  {
    venue: 'wel-well-cafe',
    title: 'Disco Decor & Wine: Christmas Edition',
    type: 'workshop',
    startDate: '2026-12-12',
    startTime: '11:00',
    endTime: '13:30',
    price: '€50',
    description:
      "Christmas edition of so.sisters.studio's disco decor workshop: make your own mirror-mosaic Christmas piece (disco snowmen, trees, stars and bells) over a glass of wine. The price includes one piece of decor and a glass of wine. DM @so.sisters.studio on Instagram to secure your spot; enter through Wel Well Cafe.",
    tags: ['crafts', 'mosaic', 'christmas'],
    organiser: { name: 'so.sisters.studio', url: 'https://sosisters.studio/' },
    source: 'poster (operator, 2026-12-01)',
  },
];

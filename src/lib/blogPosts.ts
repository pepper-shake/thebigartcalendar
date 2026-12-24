// Blog posts. Each post is a hand-built, standalone landing page under
// /blog/<slug> (its own route folder); this list feeds the /blog index, the
// sitemap and each post's metadata. The planned `posts` table (decision #0004)
// will replace it once posts are authored in the admin.

export type BlogPost = {
  slug: string;
  title: string;
  /** Short lead-in shown above the title on the landing ("Our Guide to"). */
  kicker?: string;
  /** Card title on /blog when the default (kicker + title in sentence case) reads wrong. */
  cardTitle?: string;
  /** Search/social title; defaults to `${kicker} ${title}`. Used as-is (no site-name suffix). */
  metaTitle?: string;
  description: string;
  /** Lead paragraph under the title when the post is the large card on /blog; defaults to `description`. */
  excerpt?: string;
  /** Main keyword first, then supporting ones (meta keywords + JSON-LD). */
  keywords?: string[];
  /** ISO date (YYYY-MM-DD). */
  publishedAt: string;
  /** ISO date of the last real content change (JSON-LD, Open Graph, sitemap lastmod). */
  updatedAt?: string;
  /** Site-relative share image, 1200×630 (Open Graph, X card, JSON-LD, sitemap). */
  image: string;
  imageAlt: string;
  /** Site-relative card image on the /blog index (a designed collage, 405:310). */
  cover: string;
  coverAlt: string;
  /**
   * 'landing' (default): a designed, scroll-animated page with its own wordmark,
   * so the site header shows only the menu button. 'article': a plain article
   * (`components/blog/article/`) under the normal site header.
   */
  layout?: 'landing' | 'article';
};

export const BLOG_POSTS: BlogPost[] = [
  {
    slug: 'oldest-art-supply-stores-europe',
    layout: 'article',
    title: 'The oldest art supply stores in Europe, ranked',
    description:
      'Meet the oldest art supply stores and stationery shops in Europe, from Paris pastels to London pigments, plus what to buy in each one.',
    keywords: [
      'oldest art supply stores in Europe',
      'oldest stationery shops in Europe',
      'historic art shops',
      'best art shops in London',
      'Paris art supply store',
      'Florence stationery shop',
      'marbled paper Florence',
      'handmade pastels Paris',
    ],
    publishedAt: '2026-12-23',
    updatedAt: '2026-12-24',
    // Both cropped from the Cornelissen photo (Gryffindor, CC BY-SA 3.0; credited in the post).
    image: '/blog/oldest-art-supply-stores-europe/share.jpg',
    imageAlt: 'Green shopfront of L. Cornelissen & Son art shop in London',
    cover: '/blog/oldest-art-supply-stores-europe/card-cover.jpg',
    coverAlt: 'Green shopfront of L. Cornelissen & Son art shop in London',
  },
  {
    slug: 'guggenheim-abu-dhabi-opens-frank-gehry',
    layout: 'article',
    title: "Guggenheim Abu Dhabi opens: how Frank Gehry's cones cool a museum",
    metaTitle: "Guggenheim Abu Dhabi opens: Frank Gehry's wind-tower cones explained",
    description:
      "The Guggenheim Abu Dhabi opened on 11 December 2026 after 20 years. How Frank Gehry hid the Gulf's ancient wind-tower cooling in its giant cones, and why it has no set route.",
    excerpt:
      'Twenty years in the making and Frank Gehry\'s last building: how its giant cones borrow the Gulf\'s ancient wind towers to cool the museum, and why there is no set route through its galleries',
    keywords: [
      'Guggenheim Abu Dhabi',
      'Guggenheim Abu Dhabi opening',
      'Frank Gehry last building',
      'Guggenheim Abu Dhabi cones',
      'barjeel wind tower',
      'passive cooling architecture',
      'Saadiyat Cultural District',
      'Guggenheim Abu Dhabi tickets',
    ],
    publishedAt: '2026-12-12',
    image: '/blog/guggenheim-abu-dhabi-opens-frank-gehry/share.jpg',
    imageAlt: 'The Guggenheim Abu Dhabi: sand-coloured blocks and huge leaning cones of dark steel mesh by a turquoise sea',
    // Card cover: the Louvre Abu Dhabi next door (Anna's pick, 2026-12-12; photo @nahid_uae, credited in the post).
    cover: '/blog/guggenheim-abu-dhabi-opens-frank-gehry/card-cover-louvre.jpg',
    coverAlt: "Under the Louvre Abu Dhabi's lattice dome: white cube buildings and steps around a still pool, dappled with spots of light",
  },
  {
    slug: 'christmas-workshops-lisbon',
    layout: 'article',
    kicker: 'Lisbon · Christmas 2026',
    title: '10 Christmas workshops in Lisbon to boost your festive mood',
    cardTitle: '10 Christmas workshops in Lisbon to boost your festive mood',
    metaTitle: 'Christmas Workshops in Lisbon 2026: 10 Festive Classes to Book',
    description:
      'Wreaths, tree ornaments, pottery, kintsugi, hand-dipped candles and typewritten letters: 10 Christmas workshops in Lisbon from 12 to 20 December 2026, with dates, venues and prices.',
    // Figma "Blog" 409:2177, with the candles and the 12–20 December range.
    excerpt:
      'Wreath making, tree ornaments, pottery wheel, kintsugi, hand-dipped candles and a leather journal: hands-on Christmas classes in Lisbon from 12 to 20 December, with dates and prices',
    keywords: [
      'christmas workshops lisbon',
      'workshops de Natal Lisboa',
      'christmas wreath workshop lisbon',
      'christmas ornament workshop',
      'pottery workshop lisbon',
      'roda de oleiro Lisboa',
      'kintsugi workshop lisboa',
      'leather journal workshop lisbon',
      'candle making workshop lisbon',
      'things to do in Lisbon in December',
      'Amazonas Christmas market',
    ],
    publishedAt: '2026-12-10',
    image: '/blog/christmas-workshops-lisbon/share.jpg',
    imageAlt: '10 Christmas workshops in Lisbon to boost your festive mood, in cream italic type over a box of letters to Santa',
    cover: '/blog/christmas-workshops-lisbon/card-cover.jpg',
    coverAlt: '10 Christmas workshops in Lisbon to boost your festive mood, over a box of letters to Santa by a Christmas tree',
  },
  {
    slug: 'museu-nacional-de-arte-antiga-reopens-with-free-entry',
    layout: 'article',
    title: "One of Portugal's most important museums reopens, with free entry",
    metaTitle: 'Museu Nacional de Arte Antiga reopens in Lisbon with free entry',
    description:
      'After more than a year of restoration, Lisbon\'s National Museum of Ancient Art reopens on 21 November with concerts, tours and workshops, and free entry until 1 December.',
    keywords: [
      'Museu Nacional de Arte Antiga reopening',
      'MNAA Lisbon',
      'National Museum of Ancient Art Lisbon',
      'free museums Lisbon',
      'Lisbon art events November',
      'Capela das Albertas',
    ],
    publishedAt: '2026-11-16',
    image: '/blog/museu-nacional-de-arte-antiga-reopens-with-free-entry/share.jpg',
    imageAlt: 'The Museu Nacional de Arte Antiga reopening poster: "voltámos, we are back, 21/11" over a gilded Namban screen',
    cover: '/blog/museu-nacional-de-arte-antiga-reopens-with-free-entry/card-cover.jpg',
    coverAlt: '"voltámos, we are back, 21/11" over a gilded Namban screen with Portuguese merchants',
  },
  {
    slug: 'christmas-movies-to-watch-this-holiday-season',
    kicker: '4 Cosy',
    title: 'Christmas movies to watch this holiday season',
    cardTitle: 'Christmas movies to watch this holiday season',
    metaTitle: '4 cosy Christmas movies to watch this holiday season',
    description:
      'From the Grinch to Home Alone, four Christmas movies that make December feel magical. Perfect picks for family nights, cosy evenings and holiday parties.',
    keywords: [
      'Christmas movies to watch',
      'best Christmas movies',
      'family Christmas movies',
      'classic holiday films',
      'Christmas movie night',
      'cosy Christmas movies',
    ],
    publishedAt: '2026-11-04',
    // The landing's first screen and folder.
    image: '/blog/christmas-movies-to-watch-this-holiday-season/share.jpg',
    imageAlt: '4 Cosy Christmas movies to watch this holiday season, in cream italic type on red paper with falling snow',
    cover: '/blog/christmas-movies-to-watch-this-holiday-season/card-cover.jpg',
    coverAlt: 'A red folder with film stills of Eloise, a golden pine-cone ornament and a polaroid, under the title Christmas movies to watch this holiday season',
  },
  {
    slug: 'online-stores-for-creative-christmas-gifts',
    kicker: 'Our Guide to',
    title: 'Online stores for creative Christmas gifts',
    metaTitle: 'Our guide to online stores for creative Christmas gifts',
    description:
      'Six small online shops I love for unique Christmas gifts: handmade slippers, colourful hats, happy towels, artist prints, beautiful stationery and jewellery.',
    excerpt:
      'Every year, somewhere around the first grey week of November, I make the same promise to myself: this time, no last-minute candles. No gift sets grabbed at the checkout. This time, every present will feel like it was chosen for one person only.',
    keywords: [
      'creative Christmas gifts online',
      'unique Christmas gifts',
      'handmade gifts',
      'gifts for friends',
      'Secret Santa ideas',
      'small online shops',
    ],
    publishedAt: '2026-10-27',
    // The landing's first screen: the title on velvet with gold stars.
    image: '/blog/online-stores-for-creative-christmas-gifts/share.jpg',
    imageAlt: 'Our Guide to Online stores for creative Christmas gifts, in red italic type on dark red velvet with gold stars',
    cover: '/blog/online-stores-for-creative-christmas-gifts/card-cover.jpg',
    coverAlt: 'A green envelope on red velvet with a mushroom ornament, a mug and stars: "The gift is the feeling"',
  },
];

export function getBlogPost(slug: string): BlogPost {
  const post = BLOG_POSTS.find((p) => p.slug === slug);
  if (!post) throw new Error(`Unknown blog post: ${slug}`);
  return post;
}

/** One-line card title: "Our guide to online stores for creative Christmas gifts". */
export function blogPostCardTitle(post: BlogPost): string {
  if (post.cardTitle) return post.cardTitle;
  if (!post.kicker) return post.title;
  const kicker = post.kicker.toLowerCase();
  return `${kicker[0].toUpperCase()}${kicker.slice(1)} ${post.title[0].toLowerCase()}${post.title.slice(1)}`;
}

/** The title for search results and link previews. */
export function blogPostMetaTitle(post: BlogPost): string {
  return post.metaTitle ?? (post.kicker ? `${post.kicker} ${post.title}` : post.title);
}

/** Whether `pathname` is a designed landing (the site header steps aside there). */
export function isBlogLandingPath(pathname: string): boolean {
  if (!pathname.startsWith('/blog/')) return false;
  const post = BLOG_POSTS.find((p) => pathname === blogPostPath(p.slug));
  return (post?.layout ?? 'landing') === 'landing';
}

export const blogPostPath = (slug: string) => `/blog/${slug}`;

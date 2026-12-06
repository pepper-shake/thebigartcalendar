import type { ArtEvent } from '@/types';

// What an event is made with, for the calendar's medium chips (Figma filter
// line 516:8280). Mostly workshop types, but exhibitions match too when their
// tags or title name a medium. Matched at read time from the event's tags
// first, then its title; the first medium in this list that matches wins, so
// the more specific ones (azulejo before painting/ceramics) come first. An
// event that matches none only shows under "All".
export interface Medium {
  slug: string;
  label: string;
  /** Lower-case words or phrases looked for in the tags and title. */
  keywords: string[];
}

export const MEDIUMS: Medium[] = [
  { slug: 'azulejo', label: 'Azulejo', keywords: ['azulejo', 'azulejos', 'tile painting', 'tiles', 'tile'] },
  { slug: 'drawing', label: 'Drawing', keywords: ['drawing', 'life drawing', 'sketch', 'sketching', 'urban sketching', 'botanical drawing', 'illustration', 'desenho'] },
  { slug: 'painting', label: 'Painting', keywords: ['painting', 'watercolour', 'watercolor', 'acrylic', 'oil painting', 'gouache', 'plein-air', 'plein air', 'pintura', 'aguarela', 'tapyba'] },
  { slug: 'ceramics', label: 'Ceramics', keywords: ['ceramics', 'ceramic', 'pottery', 'wheel throwing', 'wheel-throwing', 'handbuilding', 'hand-building', 'glazing', 'clay', 'cerâmica', 'ceramica', 'olaria'] },
  { slug: 'printmaking', label: 'Printmaking', keywords: ['printmaking', 'linocut', 'lino', 'etching', 'monotype', 'screen printing', 'screenprinting', 'screen-printing', 'risograph', 'riso', 'gravura', 'serigrafia'] },
  { slug: 'paper', label: 'Paper & book arts', keywords: ['paper', 'embossing', 'bookbinding', 'book binding', 'calligraphy', 'collage', 'marbling', 'paper marbling', 'encadernação', 'caligrafia'] },
  { slug: 'textile', label: 'Textile & fibre', keywords: ['textile', 'fibre', 'fiber', 'embroidery', 'weaving', 'macramé', 'macrame', 'natural dyeing', 'dyeing', 'tufting', 'punch-needle', 'punch needle', 'knitting', 'crochet', 'sewing', 'bordado', 'tecelagem'] },
  { slug: 'sculpture', label: 'Sculpture & 3D', keywords: ['sculpture', 'clay modelling', 'modelling', 'woodcarving', 'wood carving', 'carving', 'mixed-media', 'mixed media', 'escultura'] },
  { slug: 'photography', label: 'Photography', keywords: ['photography', 'photo', 'film photography', 'darkroom', 'cyanotype', 'fotografia'] },
  { slug: 'digital', label: 'Digital art', keywords: ['digital art', 'digital illustration', 'digital', 'animation', 'procreate', 'design tools'] },
  { slug: 'jewellery', label: 'Jewellery & crafts', keywords: ['jewellery', 'jewelry', 'silver', 'silversmithing', 'beads', 'beading', 'enamel', 'leather', 'joalharia'] },
];

const BY_SLUG = new Map(MEDIUMS.map((m) => [m.slug, m]));

// Whole-word match, so "tile" doesn't hit "textile" and "lino" not "linoleum".
const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const PATTERNS = MEDIUMS.map((m) => ({
  slug: m.slug,
  re: new RegExp(`(^|[^\\p{L}])(${m.keywords.map(escape).join('|')})($|[^\\p{L}])`, 'u'),
}));

const cache = new WeakMap<ArtEvent, string | null>();

/** The event's medium slug, or null when nothing matches. */
export function mediumOf(event: ArtEvent): string | null {
  const hit = cache.get(event);
  if (hit !== undefined) return hit;
  const tags = (event.tags ?? []).join(' · ').toLowerCase();
  const title = event.title.toLowerCase();
  const found = PATTERNS.find((p) => p.re.test(tags)) ?? PATTERNS.find((p) => p.re.test(title));
  const slug = found?.slug ?? null;
  cache.set(event, slug);
  return slug;
}

/** True when `mediums` is empty (no filter) or the event's medium is one of them. */
export function matchesMediums(event: ArtEvent, mediums: readonly string[]): boolean {
  if (!mediums.length) return true;
  const m = mediumOf(event);
  return m !== null && mediums.includes(m);
}

/** `?medium=ceramics,printmaking` → known medium slugs, in MEDIUMS order. */
export function parseMediumParam(value: string | string[] | undefined): string[] {
  const raw = (Array.isArray(value) ? value.join(',') : (value ?? '')).toLowerCase().split(',');
  return MEDIUMS.map((m) => m.slug).filter((s) => raw.includes(s));
}

export const mediumLabel = (slug: string | null | undefined) => (slug ? BY_SLUG.get(slug)?.label : undefined);

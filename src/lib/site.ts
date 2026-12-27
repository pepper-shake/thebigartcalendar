// Single source of truth for the site's public origin and identity.
// SITE_URL drives metadataBase, canonical URLs, sitemap, and JSON-LD.
// Override per-environment with NEXT_PUBLIC_SITE_URL (set in Vercel + .env.local).

import { PORTUGAL_ONLY_MODE } from '@/config/feature-flags';

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://thebigartcalendar.com'
).replace(/\/+$/, '');

export const SITE_NAME = 'The Big Art Calendar';

/** The site's Instagram (@thebigartcalendar): footer link + Organization `sameAs`. */
export const INSTAGRAM_URL = 'https://www.instagram.com/thebigartcalendar/';

// Region wording for titles/descriptions/copy, tied to PORTUGAL_ONLY_MODE so the
// site's words match what it shows. Use these instead of writing "Europe".
export const REGION = PORTUGAL_ONLY_MODE ? 'Portugal' : 'Europe';
/** Adjective form: "Portuguese" / "European". */
export const REGION_ADJECTIVE = PORTUGAL_ONLY_MODE ? 'Portuguese' : 'European';
/** Site tagline, e.g. in the default <title>: "Art events across Portugal". */
export const SITE_TAGLINE = `Art events across ${REGION}`;

export const SITE_DESCRIPTION = `Discover art events across ${REGION} — exhibitions, art fairs, workshops, performances, and auctions. Updated daily, free to browse.`;

/** Build an absolute URL for a site-relative path. */
export function absoluteUrl(path = '/'): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

/** Social preview (og:image) for pages without their own picture: a 1200×630
 *  capture of the homepage hero — wordmark, "Create connections through art",
 *  intro and photo collage (public/og-default.jpg). Bump `?v=` whenever the file
 *  changes: LinkedIn, Facebook etc. cache previews by URL. */
export const DEFAULT_OG_IMAGE = {
  url: '/og-default.jpg?v=2',
  width: 1200,
  height: 630,
  alt: `${SITE_NAME} — ${SITE_TAGLINE}`,
};

/** Base for every page's `openGraph`. Next merges metadata shallowly, so a page
 *  that sets `openGraph` drops the root layout's — spread this in to keep the
 *  type, site name and default image. og:title/description fall back to the
 *  page's own title/description when left out. */
export const OG_BASE = {
  type: 'website' as const,
  siteName: SITE_NAME,
  images: [DEFAULT_OG_IMAGE],
};

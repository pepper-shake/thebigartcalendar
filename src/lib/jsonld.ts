import { ArtEvent } from '@/types';
import { type Place } from '@/db/schema';
import { absoluteUrl, SITE_NAME, SITE_URL } from '@/lib/site';
import { eventSlug } from '@/lib/slug';
import { blogPostMetaTitle, blogPostPath, type BlogPost } from '@/lib/blogPosts';
import { eventTimeZone, isoWithOffset } from '@/lib/timezone';

// schema.org JSON-LD builders. These power Google's event rich results and
// help LLM crawlers understand the content. Rendered via <JsonLd>.

// Most specific schema.org Event subtype per scraper type (falls back to Event).
const SCHEMA_TYPE: Record<string, string> = {
  gallery: 'ExhibitionEvent',
  fair: 'VisualArtsEvent',
  workshop: 'EducationEvent',
  performance: 'VisualArtsEvent',
  auction: 'Event',
};

// Date-times carry the venue's UTC offset (DST-correct), e.g.
// "2026-09-27T10:00:00+01:00"; date-only events stay plain dates.
function withOffset(e: ArtEvent, date: string, time: string): string {
  const tz = eventTimeZone(e.country);
  return (tz && isoWithOffset(date, time, tz)) || `${date}T${time}`;
}

function startDateTime(e: ArtEvent): string {
  return e.startTime ? withOffset(e, e.date, e.startTime) : e.date;
}

function endDateTime(e: ArtEvent): string | undefined {
  if (e.endDate && e.endTime) return withOffset(e, e.endDate, e.endTime);
  if (e.endDate) return e.endDate;
  if (e.endTime) return withOffset(e, e.date, e.endTime);
  return undefined;
}

// Prices are scraped free text ("€45 (€55 with wine)", "45 euros (17,000 Ft)",
// "€120 (4 sessions)"), so only a number tagged with a currency counts — a bare
// digit (session count, group size) never becomes the price. The first EUR
// amount wins (the base price); otherwise the first amount in another currency.
const CURRENCY_AMOUNT =
  /(€|£|\$)\s*(\d[\d.,]*)|(\d[\d.,]*)\s*(euros?\b|eur\b|ft\b|huf\b)/gi;

function parseAmount(raw: string): string {
  // "17,000" / "13.000" are thousands separators; "22.57" / "55,50" are decimals.
  const s = raw.replace(/[.,]$/, '');
  const m = s.match(/^(\d+(?:[.,]\d{3})*)(?:[.,](\d{1,2}))?$/);
  if (!m) return s.replace(/[^0-9]/g, '');
  const whole = m[1].replace(/[.,]/g, '');
  return m[2] ? `${whole}.${m[2]}` : whole;
}

function currencyOf(symbol: string): string {
  const s = symbol.toLowerCase();
  if (s === '£') return 'GBP';
  if (s === '$') return 'USD';
  if (s === 'ft' || s === 'huf') return 'HUF';
  return 'EUR';
}

function priceToOffer(price?: string): Record<string, unknown> {
  if (!price) return {};
  const trimmed = price.trim();
  const amounts = [...trimmed.matchAll(CURRENCY_AMOUNT)].map((m) => ({
    price: parseAmount(m[2] ?? m[3]),
    priceCurrency: currencyOf(m[1] ?? m[4]),
  }));
  if (amounts.length) return amounts.find((a) => a.priceCurrency === 'EUR') ?? amounts[0];
  if (/free/i.test(trimmed)) return { price: '0', priceCurrency: 'EUR' };
  return {};
}

export function eventJsonLd(event: ArtEvent): Record<string, unknown> {
  const url = absoluteUrl(`/events/${eventSlug(event)}`);
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': SCHEMA_TYPE[event.type] ?? 'Event',
    name: event.title,
    startDate: startDateTime(event),
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    eventStatus: 'https://schema.org/EventScheduled',
    url,
  };

  const end = endDateTime(event);
  if (end) data.endDate = end;
  if (event.description) data.description = event.description;
  // Some images are site-relative (/venues/…); JSON-LD needs absolute URLs.
  if (event.image) data.image = [event.image.startsWith('/') ? absoluteUrl(event.image) : event.image];

  if (event.venue || event.city || event.address) {
    data.location = {
      '@type': 'Place',
      name: event.venue || event.city,
      ...(event.venueUrl ? { url: event.venueUrl } : {}),
      address: {
        '@type': 'PostalAddress',
        streetAddress: event.address || undefined,
        addressLocality: event.city || undefined,
        addressCountry: event.country || undefined,
      },
    };
  }

  if (event.organiserName) {
    data.organizer = {
      '@type': 'Organization',
      name: event.organiserName,
      ...(event.organiserUrl ? { url: event.organiserUrl } : {}),
    };
  }

  if (event.price || event.ticketsUrl) {
    data.offers = {
      '@type': 'Offer',
      url: event.ticketsUrl || url,
      availability: 'https://schema.org/InStock',
      ...priceToOffer(event.price),
    };
  }

  return data;
}

export function breadcrumbJsonLd(
  items: { name: string; url: string }[],
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: it.url,
    })),
  };
}

/** ItemList of links (summary-page pattern): cities, places, events. */
export function linkListJsonLd(items: { name: string; path: string }[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: absoluteUrl(it.path),
      name: it.name,
    })),
  };
}

export function itemListJsonLd(events: ArtEvent[]): Record<string, unknown> {
  return linkListJsonLd(events.map((e) => ({ name: e.title, path: `/events/${eventSlug(e)}` })));
}

export function websiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL,
  };
}

export function organizationJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    url: SITE_URL,
  };
}

// schema.org type per place category; organiser-only places are Organizations.
const PLACE_SCHEMA_TYPE: Record<string, string> = {
  gallery: 'ArtGallery',
  museum: 'Museum',
  shop: 'Store',
};

const DAY_NAMES: Record<string, string> = {
  mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday',
  fri: 'Friday', sat: 'Saturday', sun: 'Sunday',
};

// Googlebot reads only the first 2 MB of a page's HTML. Listing all of Artlier's
// 475 sessions here made the JSON-LD over 1 MB and Google cut it off mid-block
// ("Unparsable structured data"). Every event has full JSON-LD on its own page.
const MAX_PLACE_JSONLD_EVENTS = 20;

/** `events` must be soonest first: only the first 20 are listed. */
export function placeJsonLd(place: Place, events: ArtEvent[]): Record<string, unknown> {
  const url = absoluteUrl(`/places/${place.slug}`);
  const isOrgOnly = place.kind === 'organiser';
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': isOrgOnly ? 'Organization' : (PLACE_SCHEMA_TYPE[place.category ?? ''] ?? 'LocalBusiness'),
    name: place.name,
    url,
  };
  if (place.description) data.description = place.description;
  if (place.imageUrl) data.image = [place.imageUrl];
  const sameAs = [place.websiteUrl, place.instagramUrl].filter(Boolean);
  if (sameAs.length) data.sameAs = sameAs;

  if (place.address || place.city) {
    data.address = {
      '@type': 'PostalAddress',
      streetAddress: place.address || undefined,
      addressLocality: place.city || undefined,
      addressCountry: place.country || undefined,
    };
  }
  if (!isOrgOnly && place.lat != null && place.lng != null) {
    data.geo = { '@type': 'GeoCoordinates', latitude: place.lat, longitude: place.lng };
  }
  if (!isOrgOnly && place.openingHours) {
    const specs = Object.entries(place.openingHours)
      .filter(([d, v]) => DAY_NAMES[d] && typeof v === 'string' && /^\d{1,2}:\d{2}-\d{1,2}:\d{2}$/.test(v))
      .map(([d, v]) => {
        const [opens, closes] = (v as string).split('-');
        return { '@type': 'OpeningHoursSpecification', dayOfWeek: DAY_NAMES[d], opens, closes };
      });
    if (specs.length) data.openingHoursSpecification = specs;
  }
  if (events.length) data.event = events.slice(0, MAX_PLACE_JSONLD_EVENTS).map((e) => eventJsonLd(e));
  return data;
}

export function blogPostJsonLd(post: BlogPost): Record<string, unknown> {
  const url = absoluteUrl(blogPostPath(post.slug));
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: blogPostMetaTitle(post),
    description: post.description,
    ...(post.keywords?.length ? { keywords: post.keywords.join(', ') } : {}),
    image: [absoluteUrl(post.image)],
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    url,
    mainEntityOfPage: url,
    author: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: SITE_URL },
  };
}

import type { Metadata } from 'next';
import ChristmasWorkshops, { type EventImages } from '@/components/blog/christmas-workshops/ChristmasWorkshops';
import { WORKSHOPS } from '@/components/blog/christmas-workshops/workshops';
import NewsletterSignup from '@/components/home/NewsletterSignup';
import SiteFooter from '@/components/layout/SiteFooter';
import JsonLd from '@/components/seo/JsonLd';
import BlogReadTracker from '@/components/analytics/BlogReadTracker';
import { blogPostMetaTitle, blogPostPath, getBlogPost } from '@/lib/blogPosts';
import { getPublishedEvents } from '@/lib/events';
import { blogPostJsonLd } from '@/lib/jsonld';
import { absoluteUrl } from '@/lib/site';
import { eventSlug } from '@/lib/slug';

const post = getBlogPost('christmas-workshops-lisbon');
const title = blogPostMetaTitle(post);
const image = { url: post.image, width: 1200, height: 630, alt: post.imageAlt };

export const metadata: Metadata = {
  // As written for search, without the site-name suffix.
  title: { absolute: title },
  description: post.description,
  keywords: post.keywords,
  alternates: { canonical: absoluteUrl(blogPostPath(post.slug)) },
  openGraph: {
    type: 'article',
    title,
    description: post.description,
    url: absoluteUrl(blogPostPath(post.slug)),
    publishedTime: post.publishedAt,
    images: [image],
  },
  twitter: { card: 'summary_large_image', title, description: post.description, images: [image] },
};

/** Each workshop's photo is its event's image ladder (curation-aware). */
async function workshopImages(): Promise<EventImages> {
  const wanted = new Set(WORKSHOPS.flatMap((w) => w.sessions.map((s) => s.slug)));
  const images: EventImages = {};
  for (const e of await getPublishedEvents()) {
    const slug = eventSlug(e);
    if (wanted.has(slug)) images[slug] = e.imageCandidates ?? (e.image ? [e.image] : []);
  }
  return images;
}

// `layout: 'article'`: the normal site header stays above the post.
export default async function ChristmasWorkshopsPage() {
  const images = await workshopImages();
  return (
    <>
      <main className="w-full">
        <ChristmasWorkshops post={post} images={images} />
      </main>
      <NewsletterSignup
        source="blog"
        title="Want next month’s picks in your inbox?"
        lead="One e-mail a month with the best art events in Lisbon. No spam."
      />
      <SiteFooter flush />
      <JsonLd data={blogPostJsonLd(post)} />
      <BlogReadTracker slug={post.slug} />
    </>
  );
}

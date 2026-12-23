import type { Metadata } from 'next';
import OldestArtSupplyStores, { FAQ } from '@/components/blog/oldest-art-supply-stores/OldestArtSupplyStores';
import SiteFooter from '@/components/layout/SiteFooter';
import JsonLd from '@/components/seo/JsonLd';
import BlogReadTracker from '@/components/analytics/BlogReadTracker';
import { blogPostMetaTitle, blogPostPath, getBlogPost } from '@/lib/blogPosts';
import { blogPostJsonLd } from '@/lib/jsonld';
import { absoluteUrl } from '@/lib/site';

const post = getBlogPost('oldest-art-supply-stores-europe');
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

const faqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: f.a },
  })),
};

// A plain article (`layout: 'article'`): the normal site header stays.
export default function OldestArtSupplyStoresPage() {
  return (
    <div className="min-h-full flex flex-col" style={{ backgroundColor: 'var(--page)' }}>
      {/* The wide article layout is on the lighter cream, like the event pages. */}
      <span data-light-page hidden />
      <main className="flex-1 w-full">
        <OldestArtSupplyStores post={post} />
      </main>
      <SiteFooter />
      <JsonLd data={blogPostJsonLd(post)} />
      <JsonLd data={faqJsonLd} />
      <BlogReadTracker slug={post.slug} />
    </div>
  );
}

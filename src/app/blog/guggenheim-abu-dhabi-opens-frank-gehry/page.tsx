import type { Metadata } from 'next';
import GuggenheimAbuDhabi from '@/components/blog/guggenheim-abu-dhabi/GuggenheimAbuDhabi';
import SiteFooter from '@/components/layout/SiteFooter';
import JsonLd from '@/components/seo/JsonLd';
import BlogReadTracker from '@/components/analytics/BlogReadTracker';
import { blogPostMetaTitle, blogPostPath, getBlogPost } from '@/lib/blogPosts';
import { blogPostJsonLd } from '@/lib/jsonld';
import { absoluteUrl } from '@/lib/site';

const post = getBlogPost('guggenheim-abu-dhabi-opens-frank-gehry');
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

// A plain article (`layout: 'article'`): the normal site header stays.
export default function GuggenheimAbuDhabiPage() {
  return (
    <div className="min-h-full flex flex-col" style={{ backgroundColor: 'var(--page)' }}>
      {/* The Figma frame (561:3910) is on the lighter cream, like the event pages. */}
      <span data-light-page hidden />
      <main className="flex-1 w-full">
        <GuggenheimAbuDhabi post={post} />
      </main>
      <SiteFooter />
      <JsonLd data={blogPostJsonLd(post)} />
      <BlogReadTracker slug={post.slug} />
    </div>
  );
}

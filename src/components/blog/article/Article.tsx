import Image from 'next/image';
import Link from 'next/link';
import Breadcrumbs from '@/components/seo/Breadcrumbs';
import { BLOG_POSTS, blogPostCardTitle, blogPostPath, type BlogPost } from '@/lib/blogPosts';
import styles from './Article.module.css';

// The plain article layout for `layout: 'article'` posts (news, short reads):
// breadcrumbs, kicker, title, lead, a hero photo, then the post's own body.
// Everything is server-rendered; built to docs/design/style.md.
// `variant="wide"` is the Figma "Blog post — Guggenheim Abu Dhabi" layout
// (561:3910): breadcrumbs on the page gutter, a centred head, a 1030px body in
// Geist Light with full-width cropped photos, on the lighter cream.
export default function Article({
  post,
  kicker,
  lead,
  hero,
  variant = 'standard',
  children,
}: {
  post: BlogPost;
  variant?: 'standard' | 'wide';
  /** Small Geist line above the title, e.g. "News · Lisbon". */
  kicker?: string;
  lead: React.ReactNode;
  hero?: { src: string; alt: string; width: number; height: number; credit?: string };
  children: React.ReactNode;
}) {
  const date = new Date(`${post.publishedAt}T12:00:00Z`);
  // The newest other posts, so every article links to the rest of the blog.
  const more = BLOG_POSTS.filter((p) => p.slug !== post.slug)
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 3);
  const wide = variant === 'wide';
  const crumbs = (
    <Breadcrumbs
      items={[
        { name: 'Calendar', href: '/calendar' },
        { name: 'Blog', href: '/blog' },
        { name: post.title, href: blogPostPath(post.slug) },
      ]}
      {...(wide && {
        className: styles.wideCrumbs,
        colors: { trail: 'rgb(90 31 46 / 0.62)', current: 'rgb(90 31 46 / 0.62)' },
        textStyle: { fontFamily: 'var(--font-meta)', fontWeight: 400, fontSize: 14, lineHeight: 'normal' },
      })}
    />
  );
  return (
    <>
    {wide && crumbs}
    <article className={wide ? `${styles.article} ${styles.wide}` : styles.article}>
      {!wide && crumbs}
      <header className={styles.head}>
        <p className={styles.kicker}>
          {kicker && <>{kicker} · </>}
          <time dateTime={post.publishedAt}>
            {date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })}
          </time>
        </p>
        <h1 className={styles.title}>{post.title}</h1>
        <p className={styles.lead}>{lead}</p>
      </header>
      {hero && (
        <figure className={styles.hero}>
          <Image
            src={hero.src}
            alt={hero.alt}
            width={hero.width}
            height={hero.height}
            sizes="(min-width: 608px) 560px, 100vw"
            priority
          />
          {hero.credit && <figcaption>{hero.credit}</figcaption>}
        </figure>
      )}
      <div className={styles.body}>{children}</div>
      <nav className={`${styles.body} ${styles.more}`} aria-labelledby="more-posts">
        <h2 id="more-posts">More from the blog</h2>
        <ul>
          {more.map((p) => (
            <li key={p.slug}>
              <Link href={blogPostPath(p.slug)}>{blogPostCardTitle(p)}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </article>
    </>
  );
}

/** A duotone panel of key facts (dates, hours, address, link). */
export function KeyInfo({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <aside className={styles.info}>
      <h2>{title}</h2>
      <dl>{children}</dl>
    </aside>
  );
}

export function InfoRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** A muted aside for caveats ("Please note: …"). */
export function Note({ children }: { children: React.ReactNode }) {
  return <p className={styles.note}>{children}</p>;
}

/** A photo inside the body, full column width, with an optional caption and credit. */
export function Figure({
  src,
  alt,
  width,
  height,
  caption,
  credit,
  priority,
  position,
  phoneRatio,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: React.ReactNode;
  credit?: React.ReactNode;
  /** The first photo of a post with no hero: load it eagerly (it is the LCP image). */
  priority?: boolean;
  /** `variant="wide"` crops: which part of the photo to keep (CSS object-position). */
  position?: string;
  /** `variant="wide"`: the crop on phones, when 4 / 3 would cut the subject. */
  phoneRatio?: string;
}) {
  return (
    <figure className={styles.figure}>
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="(min-width: 1114px) 1030px, (min-width: 768px) calc(100vw - 84px), 100vw"
        priority={priority}
        style={{ objectPosition: position, '--phone-ratio': phoneRatio } as React.CSSProperties}
      />
      {(caption || credit) && (
        <figcaption>
          {caption}
          {caption && credit && ' · '}
          {credit && <span className={styles.credit}>{credit}</span>}
        </figcaption>
      )}
    </figure>
  );
}

'use client';

import { useActionState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';
import { joinWaitlist, type WaitlistState } from '@/app/actions/waitlist';
import WaitlistForm from './WaitlistForm';
import s from './WaitingList.module.css';

// Figma "Waiting list — Success" (523:9680): five white-framed photos,
// overlapping and tilted. Positions are each card's top-left inside the
// 404×156 collage (from Figma's rotated bounding boxes); later cards sit on
// top. Card 1 is mirrored as in Figma (rotate 171.95° + flip on y).
const PHOTOS = [
  { src: '/waiting-list/photo-1.png', left: 9.21, top: 7.71, rotate: '171.95deg', flip: true },
  { src: '/waiting-list/photo-2.png', left: 78, top: 7, rotate: '0deg' },
  { src: '/waiting-list/photo-3.png', left: 275.12, top: 7.82, rotate: '7.03deg' },
  { src: '/waiting-list/photo-4.png', left: 198, top: 6.92, rotate: '-2.29deg' },
  { src: '/waiting-list/photo-5.png', left: 138.21, top: 7.71, rotate: '8.05deg' },
];

/** The hero of /waiting-list: intro + form (518:9329), replaced after a
 *  successful sign-up by the success view (523:9681). While that shows,
 *  the page's other sections are hidden by CSS (`.main:has(.success)`). */
export default function WaitlistHero() {
  const [state, action, pending] = useActionState<WaitlistState, FormData>(joinWaitlist, { status: 'idle' });
  const done = state.status === 'ok';
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!done) return;
    trackEvent('waitlist_signup');
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, [done]);

  if (done) {
    return (
      <section className={`${s.hero} ${s.success}`} aria-labelledby="waitlist-title" role="status">
        <div className={s.intro}>
          <h1 id="waitlist-title" ref={heading} tabIndex={-1} className={s.title}>
            You’re on the list
          </h1>
          <p className={s.lead}>
            Thank you for joining! We’re starting small in Lisbon, and you’ll be the first to hear when your spot is
            ready — and when the first sketch walk is on.
          </p>
        </div>
        <div className={s.collage} aria-hidden>
          {PHOTOS.map((p) => (
            <div
              key={p.src}
              className={s.photo}
              style={{ left: p.left, top: p.top, rotate: p.rotate, scale: p.flip ? '1 -1' : undefined }}
            >
              <Image src={p.src} alt="" width={120} height={140} sizes="120px" />
            </div>
          ))}
        </div>
        <Link href="/calendar" className={s.browse}>
          Meanwhile, browse events
        </Link>
      </section>
    );
  }

  return (
    <section className={s.hero} aria-labelledby="waitlist-title">
      <div className={s.intro}>
        <h1 id="waitlist-title" className={s.title}>
          Make art with people, not alone
        </h1>
        <p className={s.lead}>
          We’re turning The Big Art Calendar into a place to find workshops and the people going to them. Join the
          waiting list and be one of the first members in Portugal
        </p>
      </div>
      <WaitlistForm state={state} action={action} pending={pending} />
    </section>
  );
}

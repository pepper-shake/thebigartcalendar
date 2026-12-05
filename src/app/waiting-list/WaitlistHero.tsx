'use client';

import { useActionState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { trackEvent } from '@/lib/analytics';
import { joinWaitlist, type WaitlistState } from '@/app/actions/waitlist';
import PhotoCollage from '@/components/shared/PhotoCollage';
import WaitlistForm from './WaitlistForm';
import s from './WaitingList.module.css';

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
        <PhotoCollage />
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

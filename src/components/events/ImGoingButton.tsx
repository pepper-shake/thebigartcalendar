'use client';

import { useActionState, useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import Link from 'next/link';
import { Dialog } from '@base-ui/react/dialog';
import { trackEvent } from '@/lib/analytics';
import { joinWaitlist, type WaitlistState } from '@/app/actions/waitlist';
import { WAITLIST_EVENT_CONSENT } from '@/lib/waitlist';
import s from './ImGoingButton.module.css';

interface Props {
  /** Classes for the trigger, so it matches the event panel's buttons. */
  className?: string;
  /** Stored in `waitlist_signups.event_slugs`. */
  eventSlug: string;
  /** "Wheel-throwing for beginners · Sat 5 Dec", the pop-up's top line. */
  label: string;
  /** 'lisbon' | 'porto' | 'elsewhere', from the event's city. */
  city: string;
  /** The organiser's booking page, for "Just book on the organiser's site". */
  bookingUrl?: string;
  /** "workshop", "exhibition", "art fair"…: "who's going to this <noun>". */
  noun?: string;
}

/** How far a visitor got before closing the pop-up (the `stage` of
 *  `im_going_close`): saw the form, started typing, or signed up. */
type Stage = 'viewed' | 'typed' | 'done';

/** The event page's "I'm going" button. Going together is a coming community
 *  feature, so it opens a pop-up (Figma "Waiting list — 'I'm going' pop-up"
 *  529:12172) that signs you up to the waiting list for this event. Before
 *  hydration / without JS it is a plain link to /waiting-list.
 *  See docs/product/waiting-list.md. */
export default function ImGoingButton({ className, eventSlug, label, city, bookingUrl, noun = 'event' }: Props) {
  const [open, setOpen] = useState(false);
  // Where the visitor is in the pop-up, for the drop-off events.
  const stage = useRef<Stage>('viewed');
  // Stable, so the pop-up's effects don't re-run (and re-send events) on every render.
  const onStage = useCallback((next: Stage) => {
    stage.current = next;
  }, []);
  // Remounting the form on each open resets it after a previous sign-up.
  const [round, setRound] = useState(0);
  // Focus lands on the e-mail field rather than the ✕.
  const emailRef = useRef<HTMLInputElement>(null);

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        // Closing (✕, Escape or a tap outside) says how far they got.
        if (!next && open) trackEvent('im_going_close', { stage: stage.current });
        setOpen(next);
      }}
    >
      <Link
        href="/waiting-list"
        className={className}
        onClick={(e) => {
          e.preventDefault();
          setRound((r) => r + 1);
          stage.current = 'viewed';
          setOpen(true);
          trackEvent('im_going_open');
        }}
      >
        I’m going
      </Link>
      <Dialog.Portal>
        <Dialog.Backdrop className={s.backdrop} />
        <Dialog.Popup className={s.modal} initialFocus={emailRef}>
          <div className={s.top}>
            <p className={s.context}>{label}</p>
            <Dialog.Close className={s.close} aria-label="Close">
              ✕
            </Dialog.Close>
          </div>
          <PopupBody
            key={round}
            eventSlug={eventSlug}
            city={city}
            bookingUrl={bookingUrl}
            noun={noun}
            emailRef={emailRef}
            onStage={onStage}
          />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function PopupBody({
  eventSlug,
  city,
  bookingUrl,
  noun,
  emailRef,
  onStage,
}: Pick<Props, 'eventSlug' | 'city' | 'bookingUrl'> & {
  noun: string;
  emailRef: RefObject<HTMLInputElement | null>;
  onStage: (stage: Stage) => void;
}) {
  const [state, action, pending] = useActionState<WaitlistState, FormData>(joinWaitlist, { status: 'idle' });
  const done = state.status === 'ok';
  const typed = useRef(false);

  useEffect(() => {
    if (done) {
      onStage('done');
      trackEvent('waitlist_signup', { from: 'event' });
    }
  }, [done, onStage]);

  // The server turned the sign-up down (bad address, no tick, DB error).
  useEffect(() => {
    if (state.status === 'error') trackEvent('im_going_error', { reason: 'server' });
  }, [state]);

  const bookLink = bookingUrl && (
    <a
      href={bookingUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={s.secondary}
      onClick={() => trackEvent('im_going_book_click', { stage: done ? 'done' : typed.current ? 'typed' : 'viewed' })}
    >
      Just book on the organiser’s site ↗
    </a>
  );

  // Not in Figma: the pop-up's thank-you, in the same type as its heading.
  if (done) {
    return (
      <>
        <Dialog.Title className={s.title}>You’re on the list</Dialog.Title>
        <Dialog.Description className={s.text}>
          We’ll e-mail you when it opens and tell you who’s going to this {noun}.
        </Dialog.Description>
        {bookLink}
      </>
    );
  }

  return (
    <>
      <Dialog.Title className={s.title}>Going with others is almost here</Dialog.Title>
      <Dialog.Description className={s.text}>
        Soon you’ll see who else is going and find people to go with. Join the waiting list and we’ll tell you who’s
        going to this {noun}.
      </Dialog.Description>
      <form
        action={action}
        className={s.form}
        key={JSON.stringify(state.values ?? null)}
        // The browser blocked the submit (empty or malformed e-mail, box not
        // ticked): one event per blocked field.
        onInvalidCapture={(e) => {
          const name = (e.target as HTMLInputElement).name;
          trackEvent('im_going_error', { reason: name === 'consent' ? 'no_consent' : 'email' });
        }}
      >
        <label className={s.field}>
          <span className={s.label}>Email</span>
          <input
            ref={emailRef}
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
            placeholder="you@example.com"
            defaultValue={state.values?.email}
            className={s.input}
            onInput={() => {
              if (typed.current) return;
              typed.current = true;
              onStage('typed');
              trackEvent('im_going_typed');
            }}
          />
        </label>
        <label className={s.consent}>
          <input type="checkbox" name="consent" value="yes" required defaultChecked={!!state.values} />
          <span className={s.box} aria-hidden />
          <span>{WAITLIST_EVENT_CONSENT}</span>
        </label>
        <input type="hidden" name="event" value={eventSlug} />
        <input type="hidden" name="city" value={city} />
        {/* Honeypot: hidden from people and screen readers. */}
        <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        {state.message && (
          <p className={s.error} role="alert">
            {state.message}
          </p>
        )}
        <button type="submit" className={s.submit} disabled={pending}>
          {pending ? 'Joining…' : 'Join the waiting list'}
        </button>
      </form>
      {bookLink}
    </>
  );
}

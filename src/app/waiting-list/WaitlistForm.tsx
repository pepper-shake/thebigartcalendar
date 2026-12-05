'use client';

import { useActionState, useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';
import { joinWaitlist, type WaitlistState } from '@/app/actions/waitlist';
import { WAITLIST_CITIES, WAITLIST_CONSENT, WAITLIST_INTERESTS } from '@/lib/waitlist';
import s from './WaitingList.module.css';

/** The /waiting-list form (Figma 518:9422). A plain form posting to a server
 *  action, so it also works before hydration / without JS. City and
 *  interests are real radio buttons / checkboxes styled as chips. */
export default function WaitlistForm() {
  const [state, action, pending] = useActionState<WaitlistState, FormData>(joinWaitlist, { status: 'idle' });

  useEffect(() => {
    if (state.status === 'ok') trackEvent('waitlist_signup');
  }, [state.status]);

  if (state.status === 'ok') {
    return (
      <p className={s.thanks} role="status">
        Thank you — you’re on the list. We’ll e-mail you as soon as your spot is ready.
      </p>
    );
  }

  const v = state.values;
  const city = v?.city ?? 'lisbon';

  return (
    // key: remount with the submitted values as defaults after an error,
    // since React resets the form once the action returns.
    <form action={action} className={s.form} key={JSON.stringify(v ?? null)}>
      <label className={s.emailField}>
        <span className={s.label}>Email address</span>
        <input
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          placeholder="you@example.com"
          defaultValue={v?.email}
          className={s.emailInput}
        />
      </label>

      <fieldset className={s.group}>
        <legend className={s.label}>Your city</legend>
        <div className={s.chips}>
          {WAITLIST_CITIES.map((c) => (
            <label key={c.value} className={s.chip}>
              <input type="radio" name="city" value={c.value} defaultChecked={c.value === city} />
              <span>{c.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={s.group}>
        <legend className={s.label}>What do you love making? (optional)</legend>
        <div className={s.chips}>
          {WAITLIST_INTERESTS.map((i) => (
            <label key={i.value} className={s.chip}>
              <input
                type="checkbox"
                name="interests"
                value={i.value}
                defaultChecked={v?.interests.includes(i.value)}
              />
              <span>{i.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className={s.consent}>
        <input type="checkbox" name="consent" value="yes" required defaultChecked={!!v} />
        <span className={s.box} aria-hidden />
        <span>{WAITLIST_CONSENT}</span>
      </label>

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
  );
}

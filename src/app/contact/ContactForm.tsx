'use client';

import { useActionState, useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';
import { sendContactMessage, type ContactState } from '@/app/actions/contact';
import s from './Contact.module.css';

/** The /contact form. A plain form posting to a server action, so it also
 *  works before hydration / without JS. Messages are stored and e-mailed:
 *  see docs/product/contact.md. */
export default function ContactForm() {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, { status: 'idle' });

  useEffect(() => {
    if (state.status === 'ok') trackEvent('contact_submit');
  }, [state.status]);

  if (state.status === 'ok') {
    return (
      <p className={s.thanks} role="status">
        Thank you — we&apos;ll be in touch soon.
      </p>
    );
  }

  const err = state.errors ?? {};
  const invalid = (f: keyof typeof err) => ({
    'aria-invalid': err[f] ? true : undefined,
    'aria-describedby': err[f] ? `${f}-error` : undefined,
  });
  const fieldError = (f: keyof typeof err) =>
    err[f] && (
      <p id={`${f}-error`} className={s.error}>
        {err[f]}
      </p>
    );

  return (
    // key: remount with the typed values as defaults after an error, since
    // React resets the form once the action returns.
    <form action={action} className={s.form} key={JSON.stringify(state.values ?? null)}>
      <div className={s.field}>
        <label htmlFor="name" className={s.label}>
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          maxLength={200}
          autoComplete="name"
          defaultValue={state.values?.name}
          className={s.input}
          {...invalid('name')}
        />
        {fieldError('name')}
      </div>

      <div className={s.field}>
        <label htmlFor="email" className={s.label}>
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          defaultValue={state.values?.email}
          className={s.input}
          {...invalid('email')}
        />
        {fieldError('email')}
      </div>

      <div className={s.field}>
        <label htmlFor="message" className={s.label}>
          Message
        </label>
        <textarea
          id="message"
          name="message"
          required
          maxLength={5000}
          defaultValue={state.values?.message}
          className={s.input}
          {...invalid('message')}
        />
        {fieldError('message')}
      </div>

      {/* Honeypot: hidden from people and screen readers. */}
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />

      {state.message && (
        <p className={s.error} role="alert">
          {state.message}
        </p>
      )}

      <button type="submit" className={s.send} disabled={pending}>
        {pending ? 'Sending…' : 'Send'}
      </button>
    </form>
  );
}

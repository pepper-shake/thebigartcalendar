'use client';

import { useState } from 'react';
import s from './Contact.module.css';

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Submission logic to be wired up
    setSubmitted(true);
  };

  if (submitted) {
    return <p className={s.thanks}>Thank you — we&apos;ll be in touch soon.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className={s.form}>
      <div className={s.field}>
        <label htmlFor="name" className={s.label}>
          Name
        </label>
        <input id="name" name="name" type="text" required autoComplete="name" className={s.input} />
      </div>

      <div className={s.field}>
        <label htmlFor="email" className={s.label}>
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className={s.input} />
      </div>

      <div className={s.field}>
        <label htmlFor="message" className={s.label}>
          Message
        </label>
        <textarea id="message" name="message" required className={s.input} />
      </div>

      <button type="submit" className={s.send}>
        Send
      </button>
    </form>
  );
}

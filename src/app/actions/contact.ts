'use server';

import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { contactMessages } from '@/db/schema';

type Field = 'name' | 'email' | 'message';

export interface ContactState {
  status: 'idle' | 'ok' | 'error';
  message?: string;
  errors?: Partial<Record<Field, string>>;
  /** What was typed, so the form can refill itself after an error. */
  values?: Record<Field, string>;
}

// Deliberately loose: the browser's type="email" already checks the format.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME = 200;
const MAX_MESSAGE = 5000;

// Where messages go. The sender must be on the domain verified in Resend
// (RESEND_EMAIL_DOMAIN, set by the Vercel integration); Resend refuses
// anything else. See docs/product/contact.md.
const TO = process.env.CONTACT_TO_EMAIL || 'joyoflittlething@gmail.com';
const FROM =
  process.env.CONTACT_FROM_EMAIL ||
  `The Big Art Calendar <contact@${process.env.RESEND_EMAIL_DOMAIN || 'thebigartcalendar.com'}>`;

/** Saves a /contact message, then e-mails it to the team. The row is the
 *  record: if the e-mail fails, the visitor still gets a thank-you and the
 *  message stays in the table with emailed_at null. */
export async function sendContactMessage(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Honeypot: a field hidden from people; bots that fill it get a fake success.
  if (String(form.get('company') ?? '').trim()) return { status: 'ok' };

  const values = {
    name: String(form.get('name') ?? '').trim(),
    email: String(form.get('email') ?? '').trim(),
    message: String(form.get('message') ?? '').trim(),
  };

  const errors: ContactState['errors'] = {};
  if (!values.name) errors.name = 'Please enter your name.';
  else if (values.name.length > MAX_NAME) errors.name = `Please keep your name under ${MAX_NAME} characters.`;
  if (values.email.length > 254 || !EMAIL_RE.test(values.email)) errors.email = 'Please enter a valid e-mail address.';
  if (!values.message) errors.message = 'Please write a message.';
  else if (values.message.length > MAX_MESSAGE)
    errors.message = `Please keep your message under ${MAX_MESSAGE} characters.`;
  if (Object.keys(errors).length) return { status: 'error', errors, values };

  let id: number;
  try {
    [{ id }] = await db.insert(contactMessages).values(values).returning({ id: contactMessages.id });
  } catch (err) {
    console.error('contact message: insert failed', err);
    return { status: 'error', message: 'Something went wrong. Please try again later.', values };
  }

  if (await emailMessage(values)) {
    await db
      .update(contactMessages)
      .set({ emailedAt: new Date() })
      .where(eq(contactMessages.id, id))
      .catch((err) => console.error('contact message: marking emailed failed', err));
  }
  return { status: 'ok' };
}

/** Sends the message as plain text via Resend's REST API. Replying to the
 *  e-mail answers the visitor. Returns false (and logs) on any failure. */
async function emailMessage({ name, email, message }: Record<Field, string>): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('contact message: RESEND_API_KEY is not set, not e-mailed');
    return false;
  }
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: FROM,
        to: [TO],
        reply_to: email,
        subject: `Contact form: ${name.replace(/\s+/g, ' ')}`,
        text: `${message}\n\n— ${name} <${email}>\nSent from the /contact form on The Big Art Calendar.`,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error('contact message: Resend responded', res.status, await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.error('contact message: Resend request failed', err);
    return false;
  }
}

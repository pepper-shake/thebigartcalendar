'use server';

import { sql } from 'drizzle-orm';
import { db } from '@/db';
import { waitlistSignups } from '@/db/schema';
import { WAITLIST_CITIES, WAITLIST_CONSENT, WAITLIST_INTERESTS } from '@/lib/waitlist';

export interface WaitlistValues {
  email: string;
  city: string;
  interests: string[];
}

export interface WaitlistState {
  status: 'idle' | 'ok' | 'error';
  message?: string;
  /** What was submitted, so the form can keep it after an error. */
  values?: WaitlistValues;
}

// Deliberately loose: the browser's type="email" already checks the format.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CITIES: readonly string[] = WAITLIST_CITIES.map((c) => c.value);
const INTERESTS: readonly string[] = WAITLIST_INTERESTS.map((i) => i.value);

/** Saves a waiting-list sign-up. Answers the same whether or not the address
 *  was already on the list (a repeat updates city and interests), so the
 *  form can't be used to probe it. */
export async function joinWaitlist(_prev: WaitlistState, form: FormData): Promise<WaitlistState> {
  // Honeypot: a field hidden from people; bots that fill it get a fake success.
  if (String(form.get('company') ?? '').trim()) return { status: 'ok' };

  const values: WaitlistValues = {
    email: String(form.get('email') ?? '').trim().toLowerCase(),
    city: String(form.get('city') ?? ''),
    interests: [...new Set(form.getAll('interests').map(String))].filter((i) => INTERESTS.includes(i)),
  };
  if (!CITIES.includes(values.city)) values.city = 'lisbon';

  if (values.email.length > 254 || !EMAIL_RE.test(values.email)) {
    return { status: 'error', message: 'Please enter a valid e-mail address.', values };
  }
  if (form.get('consent') !== 'yes') {
    return { status: 'error', message: 'Please tick the box so we can e-mail you when it opens.', values };
  }

  try {
    await db
      .insert(waitlistSignups)
      .values({ ...values, consentText: WAITLIST_CONSENT })
      .onConflictDoUpdate({
        target: waitlistSignups.email,
        set: { city: values.city, interests: values.interests, updatedAt: sql`now()` },
      });
  } catch (err) {
    console.error('waitlist signup failed', err);
    return { status: 'error', message: 'Something went wrong. Please try again later.', values };
  }
  return { status: 'ok' };
}

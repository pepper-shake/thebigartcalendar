/** Options and consent wording for the /waiting-list form
 *  (docs/product/waiting-list.md). Values are what's stored; labels are shown. */
export const WAITLIST_CITIES = [
  { value: 'lisbon', label: 'Lisbon' },
  { value: 'porto', label: 'Porto' },
  { value: 'elsewhere', label: 'Somewhere else' },
] as const;

export const WAITLIST_INTERESTS = [
  { value: 'drawing', label: 'Drawing' },
  { value: 'painting', label: 'Painting' },
  { value: 'ceramics', label: 'Ceramics' },
  { value: 'printmaking', label: 'Printmaking' },
  { value: 'curious', label: 'Just curious' },
] as const;

/** The checkbox label, stored with each sign-up as the consent record.
 *  Changing it only affects new sign-ups. */
export const WAITLIST_CONSENT = 'Email me when it opens, and with occasional news about it. Unsubscribe anytime.';

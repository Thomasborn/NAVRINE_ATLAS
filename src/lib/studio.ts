export const STUDIO_EMAIL = 'hello@navrine.com';
export const STUDIO_SITE = 'https://navrine.com';

/** Link to the brief form, carrying the Atlas entry the visitor was looking at. */
export const briefHref = (ref?: string) =>
  (ref ? `/studio?ref=${encodeURIComponent(ref)}` : '/studio') + '#brief';

export const mailto = (subject: string, body = '') =>
  `mailto:${STUDIO_EMAIL}?subject=${encodeURIComponent(subject)}` +
  (body ? `&body=${encodeURIComponent(body)}` : '');

export const gmail = (subject: string, body: string) =>
  'https://mail.google.com/mail/?view=cm&fs=1' +
  `&to=${encodeURIComponent(STUDIO_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

/**
 * Application constants
 */

export const COMPANY_INFO = {
  NAME: 'Authentyc',
  EMAIL: 'hello@authentyc.ai',
  YEAR: '2026',
} as const;

/** Vercel redirects the bare domain to www, so canonical URLs use www. */
export const SITE_URL = 'https://www.authentyc.ai';

/** Date of the privacy policy a sign-up agreed to; stored with each sign-up and profile as proof of consent. */
export const CONSENT_VERSION = '2026-12-07';

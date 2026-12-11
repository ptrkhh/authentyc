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

/** LeetVibeCode, the challenge site, is this app on its own host: middleware.ts serves its home page at /. */
export const LVC_URL = 'https://leetvibecode.authentyc.ai';

/** The site a developer signed up on: LeetVibeCode for play, Authentyc for work. */
export type Site = 'authentyc' | 'lvc';

/** Date of the privacy policy a sign-up agreed to; stored with each sign-up and profile as proof of consent. */
export const CONSENT_VERSION = '2026-12-11';

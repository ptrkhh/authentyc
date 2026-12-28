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

/**
 * Hiring: the employer list, the developer hiring pages and "open to work". Off since 24 December 2026
 * (PLAN.md). Before switching it on, update the copy's dates, the emails, the privacy policy and the terms.
 */
export const HIRING_OPEN: boolean = false;

/** Date of the privacy policy a sign-up agreed to; stored with each sign-up and profile as proof of consent. */
export const CONSENT_VERSION = '2026-12-28';

/**
 * Validation Schemas
 *
 * Zod schemas for request validation.
 */

import { z } from 'zod';
import { COUNTRIES } from '@/lib/countries';

/** Max request body size in bytes (50KB) */
export const MAX_BODY_SIZE = 50 * 1024;

/** One mailbox, one entry, at the providers known to ignore +tags (Gmail ignores dots too). Elsewhere a + can be another person. */
export function mailbox(email: string): string {
  const [name, domain] = email.split('@');
  const user = name.split('+')[0] || name;
  if (/^(gmail|googlemail)\.com$/.test(domain)) return `${user.replaceAll('.', '')}@gmail.com`;
  return /^(outlook|hotmail|live|icloud|fastmail|protonmail|proton)\.(com|me)$/.test(domain) ? `${user}@${domain}` : email;
}

/** A sign-up from the employer page (/), a developer page (/developers, /id) or LeetVibeCode. */
export const signupSchema = z.object({
  side: z.enum(['employer', 'developer']),
  /** Where a developer signed up: their emails and challenge link come from that site. */
  site: z.enum(['authentyc', 'lvc']).default('authentyc'),
  // Lowercased so case variants can't re-register an address or dodge the per-recipient email cap.
  email: z.string().trim().toLowerCase().email('Invalid email address').max(254).transform(mailbox),
  country: z.string().refine((code) => COUNTRIES.has(code), 'We do not serve this country yet'),
  /** The page's language, used for the developer's emails. */
  lang: z.enum(['en', 'id']),
  consent: z.literal(true),
});

export type SignupInput = z.infer<typeof signupSchema>;

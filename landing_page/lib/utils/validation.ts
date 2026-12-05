/**
 * Validation Schemas
 *
 * Zod schemas for request validation.
 */

import { z } from 'zod';

/** Max request body size in bytes (50KB) */
export const MAX_BODY_SIZE = 50 * 1024;

export const JOB_ROLES = ['virtual_assistant', 'customer_support', 'developer', 'other'] as const;
/** Employer countries. EU/EEA employers are not served yet, so there is no option for them. */
export const EMPLOYER_COUNTRIES = ['SG', 'AU', 'US', 'OTHER'] as const;

/**
 * Waitlist submission schema: an employer (English page) or a worker (Indonesian page).
 */
export const waitlistSchema = z.discriminatedUnion('side', [
  z.object({
    side: z.literal('employer'),
    // Lowercased so case variants can't re-register an address or dodge the per-recipient email cap.
    email: z.string().trim().toLowerCase().email('Invalid email address').max(254),
    job_role: z.enum(JOB_ROLES),
    country: z.enum(EMPLOYER_COUNTRIES),
    consent: z.literal(true),
  }),
  z.object({
    side: z.literal('worker'),
    email: z.string().trim().toLowerCase().email('Invalid email address').max(254),
    job_role: z.enum(JOB_ROLES),
    consent: z.literal(true),
  }),
]);

export type WaitlistInput = z.infer<typeof waitlistSchema>;

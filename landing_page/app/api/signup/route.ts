/**
 * POST /api/signup
 * Sign-ups from the employer page, the developer pages and LeetVibeCode. Developers get their
 * challenge link by email, on the site they signed up on.
 */

import { NextRequest, NextResponse } from 'next/server';
import { signupSchema, MAX_BODY_SIZE } from '@/lib/utils/validation';
import { supabaseServer } from '@/lib/supabase/server';
import { sendEmail } from '@/lib/email/resend';
import { getWelcomeEmail, getAlreadyRegisteredEmail, type Recipient } from '@/lib/email/templates';
import { CONSENT_VERSION, HIRING_OPEN, LVC_URL, SITE_URL } from '@/lib/constants';
import { checkRateLimit, getClientIP } from '@/lib/utils/ratelimit';
import { testUrl } from '@/lib/worktest/token';

const SUCCESS = { success: true };
/** Two, so someone who signs up as both an employer and a developer on the same day gets both emails. */
const MAX_EMAILS_PER_DAY = 2;

async function canEmail(email: string): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) return false;
  const { count } = await supabaseServer
    .from('email_jobs')
    .select('*', { count: 'exact', head: true })
    .eq('recipient_email', email)
    .neq('status', 'failed')
    .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());
  return (count ?? 0) < MAX_EMAILS_PER_DAY;
}

/** Sends one email and records it in email_jobs, so canEmail counts every send. */
async function sendTrackedEmail(type: 'welcome' | 'reminder', to: string, email: { subject: string; html: string; from?: string }) {
  const id = crypto.randomUUID();
  await supabaseServer.from('email_jobs').insert({ id, email_type: type, recipient_email: to, status: 'queued' });
  const result = await sendEmail({ to, ...email });
  if (!result.success) console.error(`[signup] ${type} email failed:`, result.error);
  await supabaseServer
    .from('email_jobs')
    .update({
      status: result.success ? 'sent' : 'failed',
      resend_email_id: result.emailId || null,
      sent_at: result.success ? new Date().toISOString() : null,
    })
    .eq('id', id);
  return result.success;
}

export async function POST(request: NextRequest) {
  try {
    const contentLength = parseInt(request.headers.get('content-length') || '0', 10);
    if (contentLength > MAX_BODY_SIZE) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413 });
    }

    const rateLimit = await checkRateLimit(getClientIP(request), '/api/signup', 5, 60 * 60 * 1000);
    if (!rateLimit.allowed) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const parsed = signupSchema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid form data' }, { status: 400 });
    }
    const data = parsed.data;
    if (!HIRING_OPEN && (data.side === 'employer' || data.site === 'authentyc')) {
      return NextResponse.json({ error: 'Authentyc is not taking sign-ups for hiring right now' }, { status: 403 });
    }

    const url = new URL(request.url);
    const row = {
      email: data.email,
      country: data.country,
      consent_version: CONSENT_VERSION,
      utm_source: url.searchParams.get('utm_source'),
      utm_medium: url.searchParams.get('utm_medium'),
      utm_campaign: url.searchParams.get('utm_campaign'),
      referrer: request.headers.get('referer'),
    };

    let id: string;
    let duplicate = false;
    if (data.side === 'developer') {
      const { data: created, error } = await supabaseServer
        .from('developers')
        .insert({ ...row, lang: data.lang, site: data.site })
        .select('id')
        .single();
      if (error?.code === '23505') {
        // Already signed up: they get the same test link again.
        const { data: existing, error: lookupError } = await supabaseServer
          .from('developers')
          .select('id')
          .eq('email', data.email)
          .single();
        if (lookupError) throw lookupError;
        id = existing.id;
        duplicate = true;
      } else if (error) {
        throw error;
      } else {
        id = created.id;
      }
    } else {
      const { error } = await supabaseServer.from('employers').insert(row);
      if (error && error.code !== '23505') throw error;
      id = '';
      duplicate = !!error;
    }

    // A duplicate answers exactly like a new sign-up, so the response can't reveal who is registered.
    if (await canEmail(data.email)) {
      const to: Recipient =
        data.side === 'developer'
          ? {
              side: 'developer',
              site: data.site,
              lang: data.lang,
              testUrl: testUrl(id, data.site === 'lvc' ? LVC_URL : SITE_URL),
            }
          : { side: 'employer' };
      const sent = await sendTrackedEmail(
        duplicate ? 'reminder' : 'welcome',
        data.email,
        duplicate ? getAlreadyRegisteredEmail(to) : getWelcomeEmail(to)
      );
      if (!sent) return NextResponse.json({ error: 'The email could not be sent' }, { status: 503 });
    }

    return NextResponse.json(SUCCESS);
  } catch (error: unknown) {
    console.error('[signup] failed:', error);
    return NextResponse.json({ error: 'Sign-up failed' }, { status: 500 });
  }
}

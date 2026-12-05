/**
 * Waitlist API Route
 *
 * POST /api/waitlist
 * Waitlist signups for employers (English page) and workers (Indonesian page); sends a welcome email.
 */

import { NextRequest, NextResponse } from 'next/server';
import { waitlistSchema, MAX_BODY_SIZE } from '@/lib/utils/validation';
import { supabaseServer } from '@/lib/supabase/server';
import { sendEmail } from '@/lib/email/resend';
import { getWelcomeEmail, getAlreadyRegisteredEmail } from '@/lib/email/templates';
import { CONSENT_VERSION } from '@/lib/constants';
import { checkRateLimit, getClientIP } from '@/lib/utils/ratelimit';
import { testUrl } from '@/lib/worktest/token';

const SUCCESS = { success: true, message: 'Successfully joined waitlist' };

async function emailedInLastDay(email: string): Promise<boolean> {
  const { count } = await supabaseServer
    .from('email_jobs')
    .select('*', { count: 'exact', head: true })
    .eq('recipient_email', email)
    .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());
  return (count ?? 0) >= 1;
}

/** Sends one email and records it in email_jobs, so emailedInLastDay counts every send. */
async function sendTrackedEmail(job: {
  waitlist_lead_id?: string;
  email_type: 'welcome' | 'reminder';
  to: string;
  email: { subject: string; html: string };
}) {
  const id = crypto.randomUUID();
  await supabaseServer.from('email_jobs').insert({
    id,
    waitlist_lead_id: job.waitlist_lead_id ?? null,
    email_type: job.email_type,
    recipient_email: job.to,
    status: 'queued',
  });
  const result = await sendEmail({ to: job.to, ...job.email });
  if (!result.success) console.error(`[waitlist] ${job.email_type} email failed:`, result.error);
  // email_jobs has no error_message column; the error is in the log line above.
  await supabaseServer
    .from('email_jobs')
    .update({
      status: result.success ? 'sent' : 'failed',
      resend_email_id: result.emailId || null,
      sent_at: result.success ? new Date().toISOString() : null,
    })
    .eq('id', id);
}

export async function POST(request: NextRequest) {
  try {
    // Enforce body size limit
    const contentLength = parseInt(request.headers.get('content-length') || '0', 10);
    if (contentLength > MAX_BODY_SIZE) {
      return NextResponse.json({ error: 'Request too large' }, { status: 413 });
    }

    // Rate limit: 5 waitlist signups per hour per IP
    const ipAddress = getClientIP(request);
    const rateLimit = await checkRateLimit(ipAddress, '/api/waitlist', 5, 60 * 60 * 1000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const data = waitlistSchema.parse(body);

    // Extract UTM params and metadata from headers
    const url = new URL(request.url);
    const utm_source = url.searchParams.get('utm_source');
    const utm_medium = url.searchParams.get('utm_medium');
    const utm_campaign = url.searchParams.get('utm_campaign');
    const referrer = request.headers.get('referer');
    const user_agent = request.headers.get('user-agent');

    // Insert into database. `interests` is a legacy NOT NULL column from the old product.
    const { data: lead, error } = await supabaseServer
      .from('waitlist_leads')
      .insert({
        email: data.email,
        side: data.side,
        job_role: data.job_role,
        country: data.side === 'employer' ? data.country : null,
        interests: [],
        consent_version: CONSENT_VERSION,
        utm_source,
        utm_medium,
        utm_campaign,
        referrer,
        user_agent,
      })
      .select()
      .single();

    if (error) {
      // Duplicate email: answer exactly like a new signup so the response can't reveal who is registered.
      if (error.code === '23505') {
        if (process.env.RESEND_API_KEY && !(await emailedInLastDay(data.email))) {
          // A registered worker gets their test link again; it is the same link as before.
          const { data: existing } = await supabaseServer
            .from('waitlist_leads')
            .select('id, side')
            .eq('email', data.email)
            .maybeSingle();
          await sendTrackedEmail({
            waitlist_lead_id: existing?.id,
            email_type: 'reminder',
            to: data.email,
            email: getAlreadyRegisteredEmail(data.side, existing?.side === 'worker' ? testUrl(existing.id) : undefined),
          });
        }
        return NextResponse.json(SUCCESS);
      }
      // Check constraint violations (e.g., invalid side value)
      if (error.code === '23514') {
        console.error('[waitlist] Database constraint violation');
        return NextResponse.json(
          { error: 'Invalid form data. Please refresh the page and try again.' },
          { status: 400 }
        );
      }
      throw error;
    }

    // Welcome email (max 1 email per 24 hours per recipient).
    if (process.env.RESEND_API_KEY && !(await emailedInLastDay(data.email))) {
      await sendTrackedEmail({
        waitlist_lead_id: lead.id,
        email_type: 'welcome',
        to: data.email,
        email: getWelcomeEmail(data.side, data.side === 'worker' ? testUrl(lead.id) : undefined),
      });
    }

    return NextResponse.json(SUCCESS);
  } catch (error: unknown) {
    console.error('Waitlist error:', error);

    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid form data' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to join waitlist' },
      { status: 500 }
    );
  }
}

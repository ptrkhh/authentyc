/**
 * Waitlist API Route
 *
 * POST /api/waitlist
 * Handles waitlist signups and sends welcome email.
 */

import { NextRequest, NextResponse } from 'next/server';
import { waitlistSchema, MAX_BODY_SIZE } from '@/lib/utils/validation';
import { supabaseServer } from '@/lib/supabase/server';
import { sendEmail } from '@/lib/email/resend';
import { getWelcomeEmailHTML, getAlreadyOnWaitlistEmailHTML } from '@/lib/email/templates';
import { checkRateLimit, getClientIP } from '@/lib/utils/ratelimit';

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
  subject: string;
  html: string;
}) {
  const id = crypto.randomUUID();
  await supabaseServer.from('email_jobs').insert({
    id,
    waitlist_lead_id: job.waitlist_lead_id ?? null,
    email_type: job.email_type,
    recipient_email: job.to,
    status: 'queued',
  });
  const result = await sendEmail({ to: job.to, subject: job.subject, html: job.html });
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

    // Insert into database
    const { data: lead, error } = await supabaseServer
      .from('waitlist_leads')
      .insert({
        ...data,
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
          await sendTrackedEmail({
            email_type: 'reminder',
            to: data.email,
            subject: "You're already on the Authentyc waitlist",
            html: getAlreadyOnWaitlistEmailHTML(),
          });
        }
        return NextResponse.json(SUCCESS);
      }
      // Check constraint violations (e.g., invalid has_ai_history value)
      if (error.code === '23514') {
        console.error('[waitlist] Database constraint violation');
        return NextResponse.json(
          { error: 'Invalid form data. Please refresh the page and try again.' },
          { status: 400 }
        );
      }
      throw error;
    }

    // Welcome email (max 1 email per 24 hours per recipient). The position goes in the email only.
    if (process.env.RESEND_API_KEY && !(await emailedInLastDay(data.email))) {
      const { data: positionData } = await supabaseServer.rpc('get_waitlist_position', {
        lead_id: lead.id,
      });
      const position = positionData || 1;
      await sendTrackedEmail({
        waitlist_lead_id: lead.id,
        email_type: 'welcome',
        to: data.email,
        subject: `Welcome to Authentyc [#${position} on the waitlist]`,
        html: getWelcomeEmailHTML({ email: data.email, waitlistPosition: position, interests: data.interests }),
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

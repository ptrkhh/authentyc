/**
 * POST /api/lvc/prompt { slug, prompt }, /api/lvc/try { slug, args }, /api/lvc/submit { slug }:
 * one move in a LeetVibeCode practice problem. The player is an anonymous cookie, set on their first move.
 */

import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { COUNTRIES } from '@/lib/countries';
import { loadAttempt, loadProblem, prompt, submit, tryInput, UUID, viewOf } from '@/lib/lvc/play';
import { checkRateLimit, getClientIP } from '@/lib/utils/ratelimit';

// The AI takes up to about 30 seconds; judging holds a sandbox for up to 20.
export const maxDuration = 60;
const MAX_BODY = 20_000;
// Per address and hour: prompts spend the shared AI's free daily quota, and the others hold a sandbox.
const LIMITS: Record<string, number> = { prompt: 60, try: 120, submit: 30 };
const schema = z.object({ slug: z.string().max(100), prompt: z.string().max(5_000).optional(), args: z.unknown().optional() });

export async function POST(request: NextRequest, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (!(action in LIMITS)) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  try {
    if (parseInt(request.headers.get('content-length') || '0', 10) > MAX_BODY) {
      return NextResponse.json({ error: `The body must be at most ${MAX_BODY} bytes.` }, { status: 413 });
    }
    // Vercel sets the visitor's country; play stores a cookie and prompts, so the sign-up form's countries apply.
    const country = request.headers.get('x-vercel-ip-country');
    if (country && !COUNTRIES.has(country)) {
      return NextResponse.json({ error: 'LeetVibeCode is not available in your country yet.' }, { status: 451 });
    }
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Send JSON: {"slug": "...", ...}.' }, { status: 400 });
    const limit = await checkRateLimit(getClientIP(request), `/api/lvc/${action}`, LIMITS[action], 60 * 60 * 1000);
    if (!limit.allowed) return NextResponse.json({ error: 'Too many requests. Try again within the hour.' }, { status: 429 });

    const problem = await loadProblem(parsed.data.slug);
    if (!problem) return NextResponse.json({ error: 'There is no such problem.' }, { status: 404 });
    const cookie = request.cookies.get('lvc_player')?.value;
    const player = cookie && UUID.test(cookie) ? cookie : randomUUID();
    const attempt = await loadAttempt(player, problem.slug);
    const outcome =
      action === 'prompt'
        ? await prompt(problem, attempt, parsed.data.prompt ?? '')
        : action === 'try'
          ? await tryInput(problem, attempt, parsed.data.args)
          : await submit(problem, attempt);
    const response =
      'error' in outcome
        ? NextResponse.json({ error: outcome.error }, { status: outcome.status })
        : NextResponse.json(viewOf(problem, outcome.attempt));
    if (player !== cookie) {
      response.cookies.set('lvc_player', player, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
    }
    return response;
  } catch (error) {
    console.error(`[lvc/${action}]`, error);
    return NextResponse.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
  }
}

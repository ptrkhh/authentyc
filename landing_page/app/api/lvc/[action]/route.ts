/**
 * POST /api/lvc/prompt { slug, prompt }, /api/lvc/try { slug, args }, /api/lvc/submit { slug }, /api/lvc/hand { slug, answers }:
 * one move in a LeetVibeCode practice problem; hand without answers opens its inputs, which is no move. The player is an anonymous cookie, set on their first move.
 */

import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { isServed } from '@/lib/countries';
import { byHand, loadAttempt, loadProblem, prompt, submit, tryInput, UUID, viewOf } from '@/lib/lvc/play';
import { STRINGS } from '@/lib/lvc/strings';
import { checkRateLimit, getClientIP } from '@/lib/utils/ratelimit';

// The AI gets 44 seconds at most and judging about 5.
export const maxDuration = 60;
const MAX_BODY = 5_000; // runs are saved and sent with every page
// Per address and day: prompts spend the free daily allowance that everyone shares, and the others hold a
// sandbox. A new cookie starts new games, so this is the only limit per person, and a campus or a phone network can share it.
const LIMITS = { prompt: 60, try: 400, submit: 60, hand: 400 };
const isAction = (action: string): action is keyof typeof LIMITS => Object.hasOwn(LIMITS, action);
const schema = z.object({ slug: z.string().max(100), prompt: z.string().max(5_000).optional(), args: z.unknown().optional(), answers: z.array(z.string()).optional() });

export async function POST(request: NextRequest, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (!isAction(action)) return NextResponse.json({ error: 'Not found.' }, { status: 404 });
  const lang = request.headers.get('x-lang') === 'id' ? 'id' : 'en'; // the page's language, from Play.tsx
  const t = STRINGS[lang].errors;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) {
      return NextResponse.json({ error: t.tooLong }, { status: 413 });
    }
    // Vercel sets the visitor's country; play stores a cookie and prompts, so the sign-up form's countries apply.
    if (!isServed(request.headers)) {
      return NextResponse.json({ error: STRINGS[lang].notServed }, { status: 451 });
    }
    let json: unknown = null;
    try {
      json = JSON.parse(text);
    } catch {
      // The schema refuses null.
    }
    const parsed = schema.safeParse(json);
    if (!parsed.success) return NextResponse.json({ error: 'Send JSON: {"slug": "...", ...}.' }, { status: 400 });
    const limit = await checkRateLimit(getClientIP(request), `/api/lvc/${action}`, LIMITS[action], 24 * 60 * 60 * 1000);
    if (!limit.allowed) return NextResponse.json({ error: t.network(t.networkMoves[action]) }, { status: 429 });

    const problem = await loadProblem(parsed.data.slug);
    if (!problem) return NextResponse.json({ error: t.noProblem }, { status: 404 });
    const cookie = request.cookies.get('lvc_player')?.value;
    const player = cookie && UUID.test(cookie) ? cookie : randomUUID();
    const attempt = await loadAttempt(player, problem.slug);
    const outcome =
      action === 'prompt'
        ? await prompt(problem, attempt, parsed.data.prompt ?? '', lang)
        : action === 'try'
          ? await tryInput(problem, attempt, parsed.data.args, t)
          : action === 'hand'
            ? await byHand(problem, attempt, parsed.data.answers, t)
            : await submit(problem, attempt, lang);
    const response =
      'error' in outcome
        ? NextResponse.json({ error: outcome.error, aiOff: outcome.aiOff }, { status: outcome.status })
        : NextResponse.json(viewOf(problem, outcome.attempt, lang));
    if (player !== cookie) {
      response.cookies.set('lvc_player', player, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 24 * 365 });
    }
    return response;
  } catch (error) {
    console.error(`[lvc/${action}]`, error);
    return NextResponse.json({ error: t.generic }, { status: 500 });
  }
}

/**
 * POST /api/test/run { token, input }: runs the old code on one input of the developer's choice.
 * An input the old code rejects does not use a run.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit, getClientIP } from '@/lib/utils/ratelimit';
import { runOracle } from '@/lib/worktest/judge';
import { loadTest, statusOf, spendTurn } from '@/lib/worktest/session';
import { supabaseServer } from '@/lib/supabase/server';

const MAX_BODY = 10_000;
const schema = z.object({ token: z.string().max(200), input: z.unknown() });

export async function POST(request: NextRequest) {
  try {
    if (parseInt(request.headers.get('content-length') || '0', 10) > MAX_BODY) {
      return NextResponse.json({ error: `The body must be at most ${MAX_BODY} bytes.` }, { status: 413 });
    }
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Send JSON: {"token": "...", "input": ...}.' }, { status: 400 });
    // Rejected inputs are free and each run starts a sandbox, so cap calls per address.
    const limit = await checkRateLimit(getClientIP(request), '/api/test/run', 120, 60 * 60 * 1000);
    if (!limit.allowed) return NextResponse.json({ error: 'Too many requests. Try again within the hour.' }, { status: 429 });

    const test = await loadTest(parsed.data.token);
    if (!test) return NextResponse.json({ error: 'This test link is not valid.' }, { status: 404 });
    const s = test.session;
    if (!s) return NextResponse.json({ error: 'Start the test first.' }, { status: 409 });
    const status = statusOf(s);
    if (status.finished) return NextResponse.json({ error: 'This test is finished.', ...status }, { status: 409 });
    if (status.secondsLeft === 0) return NextResponse.json({ error: 'Time is up.', ...status }, { status: 403 });
    if (status.runsLeft === 0) return NextResponse.json({ error: 'No runs left.', ...status }, { status: 429 });

    const result = await runOracle(s.variant.oracle_js, parsed.data.input);
    if ('error' in result) return NextResponse.json({ error: result.error, ...status }, { status: 400 });
    const runsLeft = await spendTurn(s.id, 'run');
    if (runsLeft === null) return NextResponse.json({ error: 'No runs left.', ...status, runsLeft: 0 }, { status: 429 });
    const { error } = await supabaseServer
      .from('test_events')
      .insert({ session_id: s.id, kind: 'run', input: parsed.data.input, output: result.output });
    if (error) throw error;
    return NextResponse.json({ output: result.output, ...status, runsLeft });
  } catch (error) {
    console.error('[test/run]', error);
    return NextResponse.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
  }
}

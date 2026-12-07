/**
 * POST /api/test/submit { token, code }: judges the developer's code on the hidden cases. The
 * answer is "n of N passed" only, so the hidden inputs stay hidden. Code that fails to load does
 * not use a submission.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit, getClientIP } from '@/lib/utils/ratelimit';
import { runCases } from '@/lib/worktest/judge';
import { MAX_CODE_CHARS } from '@/lib/worktest/profile';
import { SUBMIT_GRACE_MS, deadline, loadTest, score, statusOf, spendTurn } from '@/lib/worktest/session';
import { supabaseServer } from '@/lib/supabase/server';

export const maxDuration = 30;

const schema = z.object({ token: z.string().max(200), code: z.string().trim().min(1).max(MAX_CODE_CHARS) });

export async function POST(request: NextRequest) {
  try {
    // JSON escaping can double the size of the code.
    if (parseInt(request.headers.get('content-length') || '0', 10) > 2 * MAX_CODE_CHARS + 1_000) {
      return NextResponse.json({ error: `code must be at most ${MAX_CODE_CHARS} characters.` }, { status: 413 });
    }
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: `Send JSON: {"token": "...", "code": "..."}, with code of 1 to ${MAX_CODE_CHARS} characters.` },
        { status: 400 },
      );
    }
    // Judging holds a CPU for up to 20 seconds.
    const limit = await checkRateLimit(getClientIP(request), '/api/test/submit', 20, 60 * 60 * 1000);
    if (!limit.allowed) return NextResponse.json({ error: 'Too many requests. Try again within the hour.' }, { status: 429 });

    const test = await loadTest(parsed.data.token);
    if (!test) return NextResponse.json({ error: 'This test link is not valid.' }, { status: 404 });
    const s = test.session;
    if (!s) return NextResponse.json({ error: 'Start the test first.' }, { status: 409 });
    const status = statusOf(s);
    if (status.finished) return NextResponse.json({ error: 'This test is finished.', ...status }, { status: 409 });
    if (Date.now() > deadline(s) + SUBMIT_GRACE_MS) return NextResponse.json({ error: 'Time is up.', ...status }, { status: 403 });
    if (status.submissionsLeft === 0) return NextResponse.json({ error: 'No submissions left.', ...status }, { status: 429 });

    const { cases, fn_name, submit_budget } = s.variant;
    const { loadError, results } = await runCases(parsed.data.code, fn_name, cases);
    if (loadError) return NextResponse.json({ error: loadError, ...status }, { status: 400 });
    const submissionsLeft = await spendTurn(s.id, 'submit');
    if (submissionsLeft === null) {
      return NextResponse.json({ error: 'No submissions left.', ...status, submissionsLeft: 0 }, { status: 429 });
    }
    const passed = results.filter((r) => r.passed).length;
    const { error } = await supabaseServer.from('test_events').insert({
      session_id: s.id,
      kind: 'submit',
      code: parsed.data.code,
      passed,
      total: cases.length,
      score: score(cases, results, submit_budget - submissionsLeft - 1),
    });
    if (error) throw error;
    return NextResponse.json({ passed, total: cases.length, ...status, submissionsLeft });
  } catch (error) {
    console.error('[test/submit]', error);
    return NextResponse.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
  }
}

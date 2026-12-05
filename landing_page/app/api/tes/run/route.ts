/**
 * POST /api/tes/run: runs a developer's code against the public examples only, so the
 * worker can see outputs. Hidden tests run once, at submission.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit } from '@/lib/utils/ratelimit';
import { runCases } from '@/lib/worktest/judge';
import { findInvite, getTestCases } from '@/lib/worktest/server';
import { MAX_ANSWER_CHARS } from '@/lib/worktest/tasks';

export const maxDuration = 30;

const schema = z.object({ token: z.string().max(200), code: z.string().min(1).max(MAX_ANSWER_CHARS.code) });

export async function POST(request: NextRequest) {
  try {
    if (parseInt(request.headers.get('content-length') || '0', 10) > 2 * MAX_ANSWER_CHARS.code) {
      return NextResponse.json({ error: 'Kode terlalu panjang.' }, { status: 413 });
    }
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Data tidak valid.' }, { status: 400 });
    const invite = await findInvite(parsed.data.token);
    if (!invite || invite.task.kind !== 'code') return NextResponse.json({ error: 'Link tidak valid.' }, { status: 404 });
    if (invite.submitted) return NextResponse.json({ error: 'Tes ini sudah dikirim.' }, { status: 409 });

    // Each run can hold a CPU for a few seconds, and the hosting plan has a monthly CPU budget.
    const limit = await checkRateLimit(`lead:${invite.leadId}`, '/api/tes/run', 40, 60 * 60 * 1000);
    if (!limit.allowed) {
      return NextResponse.json({ error: 'Terlalu sering. Coba lagi dalam satu jam.' }, { status: 429 });
    }
    const { fnName, examples } = await getTestCases(invite.task.id, false);
    const { loadError, results } = await runCases(parsed.data.code, fnName, examples, 1_000);
    return NextResponse.json({ loadError, results });
  } catch (error) {
    console.error('[tes/run]', error);
    return NextResponse.json({ error: 'Terjadi kesalahan. Coba lagi.' }, { status: 500 });
  }
}

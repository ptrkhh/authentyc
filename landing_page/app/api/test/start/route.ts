/** POST /api/test/start { token }: starts the clock (once) and returns the test, with the brief. */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { loadTest, startTest, viewOf } from '@/lib/worktest/session';

const schema = z.object({ token: z.string().max(200) });

export async function POST(request: NextRequest) {
  try {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Send JSON: {"token": "..."}.' }, { status: 400 });
    let test = await loadTest(parsed.data.token);
    if (!test) return NextResponse.json({ error: 'This test link is not valid.' }, { status: 404 });
    if (!test.session) {
      await startTest(test.developerId);
      test = await loadTest(parsed.data.token);
      if (!test) return NextResponse.json({ error: 'This test link is not valid.' }, { status: 404 });
    }
    return NextResponse.json(await viewOf(test));
  } catch (error) {
    console.error('[test/start]', error);
    return NextResponse.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
  }
}

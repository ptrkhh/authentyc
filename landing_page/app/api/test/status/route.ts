/** GET /api/test/status?token=...: the test as the developer sees it. Does not start the clock. */

import { NextRequest, NextResponse } from 'next/server';
import { loadTest, viewOf } from '@/lib/worktest/session';

export async function GET(request: NextRequest) {
  try {
    const test = await loadTest((request.nextUrl.searchParams.get('token') ?? '').slice(0, 200));
    if (!test) return NextResponse.json({ error: 'This test link is not valid.' }, { status: 404 });
    return NextResponse.json(await viewOf(test));
  } catch (error) {
    console.error('[test/status]', error);
    return NextResponse.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
  }
}

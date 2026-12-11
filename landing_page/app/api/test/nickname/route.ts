/**
 * POST /api/test/nickname { token, nickname }: after the test, puts the developer on the public
 * LeetVibeCode leaderboard under a nickname, or takes them off it with null.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseServer } from '@/lib/supabase/server';
import { NICKNAME } from '@/lib/worktest/profile';
import { loadTest } from '@/lib/worktest/session';

const schema = z.object({ token: z.string().max(200), nickname: z.string().trim().regex(NICKNAME).nullable() });

export async function POST(request: NextRequest) {
  try {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Choose a nickname of 3 to 20 letters, digits, _ or -. Send JSON: {"token": "...", "nickname": "..."}, or null to leave the leaderboard.' },
        { status: 400 },
      );
    }
    const { token, nickname } = parsed.data;
    const test = await loadTest(token);
    if (!test) return NextResponse.json({ error: 'This test link is not valid.' }, { status: 404 });
    if (!test.session?.finished_at) return NextResponse.json({ error: 'Finish the test first.' }, { status: 409 });

    const { error } = await supabaseServer.from('developers').update({ nickname }).eq('id', test.developerId);
    if (error?.code === '23505') return NextResponse.json({ error: 'That nickname is taken. Try another.' }, { status: 409 });
    if (error) throw error;
    return NextResponse.json({ nickname });
  } catch (error) {
    console.error('[test/nickname]', error);
    return NextResponse.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
  }
}

/**
 * POST /api/test/finish { token }: ends the test, stores the best submission's score and returns
 * the test with the score. Finishing again returns the same.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseServer } from '@/lib/supabase/server';
import { bestScore, loadTest, viewOf } from '@/lib/worktest/session';

const schema = z.object({ token: z.string().max(200) });

export async function POST(request: NextRequest) {
  try {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: 'Send JSON: {"token": "..."}.' }, { status: 400 });
    const test = await loadTest(parsed.data.token);
    if (!test) return NextResponse.json({ error: 'This test link is not valid.' }, { status: 404 });
    const s = test.session;
    if (!s) return NextResponse.json({ error: 'Start the test first.' }, { status: 409 });

    if (!s.finished_at) {
      // shortcut: a submission still being judged when Finish lands is not counted; fine while judging takes about a second.
      const events = await supabaseServer.from('test_events').select('score').eq('session_id', s.id).eq('kind', 'submit');
      if (events.error) throw events.error;
      const finished = { finished_at: new Date().toISOString(), score: bestScore(events.data.map((e) => e.score)) };
      const update = await supabaseServer.from('test_sessions').update(finished).eq('id', s.id).is('finished_at', null);
      if (update.error) throw update.error;
      Object.assign(s, finished);
    }
    return NextResponse.json(await viewOf(test));
  } catch (error) {
    console.error('[test/finish]', error);
    return NextResponse.json({ error: 'Something went wrong. Try again.' }, { status: 500 });
  }
}

/** POST /api/view { path, source }: components/ReportView counts one visit. */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { loadProblem } from '@/lib/lvc/play';
import { supabaseServer } from '@/lib/supabase/server';
import { checkRateLimit } from '@/lib/utils/ratelimit';
import { isBot, PAGES, PROBLEM } from '@/lib/views';

const schema = z.object({ path: z.string().max(100), source: z.string().regex(/^[a-z0-9._-]{1,40}(\/[a-z0-9._-]{1,40})?$/) }); // as viewSource writes it
const answer = (status: number) => new NextResponse(null, { status });

export async function POST(request: NextRequest) {
  try {
    const parsed = schema.safeParse(await request.json().catch(() => null));
    if (!parsed.success || isBot(request.headers)) return answer(400);
    const { path, source } = parsed.data;
    // One limit for everybody: the privacy policy does not list these pages among those that store an IP address.
    if (!(await checkRateLimit('everyone', '/api/view', 300, 60_000)).allowed) return answer(429);
    const english = path.replace(/^\/lvc\/id(?=\/|$)/, '/lvc');
    const real = PAGES.some((page) => page === english) || (english.startsWith(PROBLEM) && (await loadProblem(english.slice(PROBLEM.length))));
    if (!real) return answer(404);
    const { error } = await supabaseServer.rpc('count_view', { p_path: path, p_source: source });
    if (error) throw error;
    return answer(204);
  } catch (error) {
    console.error('[view]', error);
    return answer(500);
  }
}

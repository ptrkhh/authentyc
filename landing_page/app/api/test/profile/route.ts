/**
 * POST /api/test/profile (multipart form): "open to work". After the test, a voice walkthrough,
 * the developer's profile, and their consent to show the profile and the test to employers.
 * Sending it again replaces both. Returns the test.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseServer } from '@/lib/supabase/server';
import { CONSENT_VERSION, HIRING_OPEN } from '@/lib/constants';
import { AUDIO_TYPES, AVAILABILITY, EXPERIENCE, MAX_AUDIO_BYTES, githubUrl } from '@/lib/worktest/profile';
import { loadTest, viewOf } from '@/lib/worktest/session';
import { checkRateLimit, getClientIP } from '@/lib/utils/ratelimit';

const oneOf = (options: object) => z.string().refine((value) => Object.hasOwn(options, value));

const schema = z.object({
  token: z.string().max(200),
  display_name: z.string().trim().min(1).max(80),
  experience: oneOf(EXPERIENCE),
  availability: oneOf(AVAILABILITY),
  expected_pay_usd: z.coerce.number().int().min(100).max(100_000),
  github: z.string().max(200).optional().transform((value, ctx) => {
    if (!value?.trim()) return null;
    const url = githubUrl(value);
    if (!url) ctx.addIssue({ code: 'custom', message: 'Not a GitHub profile' });
    return url;
  }),
  consent: z.literal('true'),
});

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  if (!HIRING_OPEN) return fail('Open to work is switched off for now.', 403);
  try {
    if (parseInt(request.headers.get('content-length') || '0', 10) > MAX_AUDIO_BYTES + 100_000) {
      return fail('The recording is too big.', 413);
    }
    // Each call can upload 3 MB.
    const limit = await checkRateLimit(getClientIP(request), '/api/test/profile', 10, 60 * 60 * 1000);
    if (!limit.allowed) return fail('Too many requests. Try again within the hour.', 429);
    const form = await request.formData().catch(() => null);
    const parsed = schema.safeParse(form ? Object.fromEntries([...form].filter(([, v]) => typeof v === 'string')) : null);
    if (!parsed.success) return fail('Check the form: every field except GitHub is required.', 400);
    const audio = form?.get('audio');
    const audioType = audio instanceof Blob ? audio.type.split(';')[0] : '';
    if (!(audio instanceof Blob) || !AUDIO_TYPES[audioType] || audio.size === 0 || audio.size > MAX_AUDIO_BYTES) {
      return fail('The recording did not come through. Record it again.', 400);
    }
    const data = parsed.data;

    const test = await loadTest(data.token);
    if (!test) return fail('This test link is not valid.', 404);
    if (!test.session?.finished_at) return fail('Finish the test first.', 409);

    const audioPath = `${test.developerId}.${AUDIO_TYPES[audioType]}`;
    const upload = await supabaseServer.storage
      .from('work-samples')
      .upload(audioPath, audio, { contentType: audioType, upsert: true });
    if (upload.error) throw upload.error;
    const profile = await supabaseServer
      .from('developers')
      .update({
        display_name: data.display_name,
        experience: data.experience,
        availability: data.availability,
        expected_pay_usd: data.expected_pay_usd,
        github_url: data.github,
        profile_consent_version: CONSENT_VERSION,
      })
      .eq('id', test.developerId);
    if (profile.error) throw profile.error;
    const session = await supabaseServer.from('test_sessions').update({ audio_path: audioPath }).eq('id', test.session.id);
    if (session.error) throw session.error;

    return NextResponse.json(
      await viewOf({
        ...test,
        developer: { ...test.developer, profile_consent_version: CONSENT_VERSION },
        session: { ...test.session, audio_path: audioPath },
      }),
    );
  } catch (error) {
    console.error('[test/profile]', error);
    return fail('Something went wrong. Try again.', 500);
  }
}

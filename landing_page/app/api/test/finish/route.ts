/**
 * POST /api/test/finish (multipart form): ends the test with a voice walkthrough and the
 * developer's profile, and their consent to show the profile and the test to employers.
 * Returns the test with the developer's score.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseServer } from '@/lib/supabase/server';
import { CONSENT_VERSION } from '@/lib/constants';
import { AUDIO_TYPES, AVAILABILITY, EXPERIENCE, MAX_AUDIO_BYTES, githubUrl } from '@/lib/worktest/profile';
import { loadTest, viewOf } from '@/lib/worktest/session';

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
  try {
    if (parseInt(request.headers.get('content-length') || '0', 10) > MAX_AUDIO_BYTES + 100_000) {
      return fail('The recording is too big.', 413);
    }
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
    if (!test.session) return fail('Start the test first.', 409);
    if (test.session.finished_at) return fail('This test is already finished.', 409);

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
    const finishedAt = new Date().toISOString();
    const finish = await supabaseServer
      .from('test_sessions')
      .update({ finished_at: finishedAt, audio_path: audioPath })
      .eq('id', test.session.id)
      .is('finished_at', null);
    if (finish.error) throw finish.error;

    return NextResponse.json(await viewOf({ ...test, session: { ...test.session, finished_at: finishedAt } }));
  } catch (error) {
    console.error('[test/finish]', error);
    return fail('Something went wrong. Try again.', 500);
  }
}

/**
 * POST /api/tes/submit (multipart form): a worker's one submission. It holds the answer or
 * code, a voice recording, profile fields, and consent to show all of it to employers.
 * Hidden-test results go back as a count only, so they cannot leak the hidden inputs.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { supabaseServer } from '@/lib/supabase/server';
import { checkRateLimit } from '@/lib/utils/ratelimit';
import { CONSENT_VERSION } from '@/lib/constants';
import { runCases } from '@/lib/worktest/judge';
import { findInvite, getTestCases } from '@/lib/worktest/server';
import { AUDIO_TYPES, AVAILABILITY, EXPERIENCE, MAX_ANSWER_CHARS, MAX_AUDIO_BYTES } from '@/lib/worktest/tasks';

export const maxDuration = 30;

const oneOf = (options: object) => z.string().refine((value) => Object.hasOwn(options, value));

const schema = z.object({
  token: z.string().max(200),
  // Browsers send textarea line breaks as \r\n; count each once, as the textarea's maxLength does.
  answer: z.string().overwrite((s) => s.replace(/\r\n?/g, '\n')).trim().min(1).max(MAX_ANSWER_CHARS.code),
  name: z.string().trim().min(1).max(60),
  experience: oneOf(EXPERIENCE),
  availability: oneOf(AVAILABILITY),
  pay: z.coerce.number().int().min(100).max(20_000),
  consent: z.literal('true'),
});

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  try {
    if (parseInt(request.headers.get('content-length') || '0', 10) > 4 * 1024 * 1024) {
      return fail('Kiriman terlalu besar.', 413);
    }
    const form = await request.formData().catch(() => null);
    const parsed = schema.safeParse(form ? Object.fromEntries(form) : null);
    const audio = form?.get('audio');
    const audioType = audio instanceof Blob ? audio.type.split(';')[0] : '';
    if (!parsed.success) return fail('Periksa kembali isianmu.', 400);
    if (!(audio instanceof Blob) || !AUDIO_TYPES[audioType] || audio.size === 0 || audio.size > MAX_AUDIO_BYTES) {
      return fail('Rekaman suara tidak valid. Coba rekam ulang.', 400);
    }
    const data = parsed.data;

    const invite = await findInvite(data.token);
    if (!invite) return fail('Link tidak valid.', 404);
    if (invite.submitted) return fail('Tes ini sudah dikirim.', 409);
    if (data.answer.length > MAX_ANSWER_CHARS[invite.task.kind]) return fail('Jawabanmu terlalu panjang.', 400);
    const limit = await checkRateLimit(`lead:${invite.leadId}`, '/api/tes/submit', 5, 60 * 60 * 1000);
    if (!limit.allowed) return fail('Terlalu sering. Coba lagi dalam satu jam.', 429);

    let tests: { passed: number; total: number } | null = null;
    if (invite.task.kind === 'code') {
      const { fnName, examples, hidden } = await getTestCases(invite.task.id, true);
      const run = await runCases(data.answer, fnName, [...examples, ...hidden]);
      tests = { passed: run.results.filter((r) => r.passed).length, total: examples.length + hidden.length };
    }

    // The row goes in first: its unique lead id makes a second, concurrent submission fail here.
    const audioPath = `${invite.leadId}.${AUDIO_TYPES[audioType]}`;
    const { error } = await supabaseServer.from('work_samples').insert({
      waitlist_lead_id: invite.leadId,
      task_id: invite.task.id,
      display_name: data.name,
      experience: data.experience,
      availability: data.availability,
      expected_pay_usd: data.pay,
      answer: data.answer,
      tests_passed: tests?.passed ?? null,
      tests_total: tests?.total ?? null,
      audio_path: audioPath,
      consent_version: CONSENT_VERSION,
    });
    if (error?.code === '23505') return fail('Tes ini sudah dikirim.', 409);
    if (error) throw error;

    const upload = await supabaseServer.storage
      .from('work-samples')
      .upload(audioPath, audio, { contentType: audioType, upsert: true });
    if (upload.error) {
      await supabaseServer.from('work_samples').delete().eq('waitlist_lead_id', invite.leadId);
      throw upload.error;
    }
    return NextResponse.json({ ok: true, tests });
  } catch (error) {
    console.error('[tes/submit]', error);
    return fail('Terjadi kesalahan. Coba kirim lagi.', 500);
  }
}

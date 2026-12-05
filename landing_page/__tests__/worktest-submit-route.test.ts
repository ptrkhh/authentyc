/** @jest-environment node */
// jest.mock takes relative paths: the SWC transform rewrites @/ only in imports.
// A worker submits once; hidden-test results go back only as a count.
import { NextRequest } from 'next/server';

const LEAD = '6f1c1d1e-0000-4000-8000-000000000001';
let calls: unknown[][] = [];
let submitted = false;
let insertError: { code: string } | null = null;
let uploadError: Error | null = null;

jest.mock('../lib/utils/ratelimit', () => ({ checkRateLimit: async () => ({ allowed: true }) }));
jest.mock('../lib/worktest/server', () => ({
  findInvite: async (token: string) =>
    token === 'good' ? { leadId: LEAD, task: { id: 'dev-1', kind: 'code' }, submitted }
      : token === 'text' ? { leadId: LEAD, task: { id: 'va-1', kind: 'text' }, submitted } : null,
  getTestCases: async () => ({
    fnName: 'add',
    examples: [{ args: [1, 2], expected: 3 }],
    hidden: [{ args: [2, 2], expected: 4 }, { args: [0, 0], expected: 1 }],
  }),
}));
jest.mock('../lib/supabase/server', () => ({
  supabaseServer: {
    from: () => ({
      insert: async (row: unknown) => (calls.push(['insert', row]), { error: insertError }),
      delete: () => ({ eq: async () => (calls.push(['delete']), { error: null }) }),
    }),
    storage: {
      from: (bucket: string) => ({
        upload: async (path: string, _body: unknown, options: unknown) => (
          calls.push(['upload', bucket, path, options]), { error: uploadError }
        ),
      }),
    },
  },
}));

import { POST } from '@/app/api/tes/submit/route';

function submit(fields: Record<string, string> = {}, audio: Blob | null = new Blob(['x'], { type: 'audio/webm;codecs=opus' })) {
  const form = new FormData();
  const base = { token: 'good', answer: 'function add(a, b) { return a + b }', name: 'Rina', experience: '1-3', availability: 'full_time', pay: '800', consent: 'true' };
  for (const [key, value] of Object.entries({ ...base, ...fields })) form.set(key, value);
  if (audio) form.set('audio', audio, 'voice');
  return POST(new NextRequest('https://www.authentyc.ai/api/tes/submit', { method: 'POST', body: form }));
}

beforeEach(() => {
  calls = [];
  submitted = false;
  insertError = null;
  uploadError = null;
});

it('stores a code submission and returns only the count of passed tests', async () => {
  const response = await submit();
  expect(await response.json()).toEqual({ ok: true, tests: { passed: 2, total: 3 } });
  expect(calls).toEqual([
    ['insert', expect.objectContaining({ waitlist_lead_id: LEAD, task_id: 'dev-1', expected_pay_usd: 800, tests_passed: 2, tests_total: 3, audio_path: `${LEAD}.webm` })],
    ['upload', 'work-samples', `${LEAD}.webm`, { contentType: 'audio/webm', upsert: true }],
  ]);
});

it('counts a line break once, as the textarea does', async () => {
  // 5,000 characters in the textarea, 5,005 as the browser sends them.
  const response = await submit({ token: 'text', answer: 'a'.repeat(4_990) + '\r\nb'.repeat(5) });
  expect(await response.json()).toEqual({ ok: true, tests: null });
  expect(calls[0]).toEqual(['insert', expect.objectContaining({ task_id: 'va-1', answer: 'a'.repeat(4_990) + '\nb'.repeat(5) })]);
});

it('accepts one submission per worker', async () => {
  submitted = true;
  expect((await submit()).status).toBe(409);
  submitted = false;
  insertError = { code: '23505' }; // another tab submitted at the same moment
  expect((await submit()).status).toBe(409);
  expect(calls.map((c) => c[0])).toEqual(['insert']);
});

it('removes the row when the recording fails to upload, so the worker can send again', async () => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
  uploadError = new Error('storage down');
  expect((await submit()).status).toBe(500);
  expect(calls.map((c) => c[0])).toEqual(['insert', 'upload', 'delete']);
});

it('rejects a missing or non-audio recording and a forged link', async () => {
  expect((await submit({}, null)).status).toBe(400);
  expect((await submit({}, new Blob(['x'], { type: 'video/mp4' }))).status).toBe(400);
  expect((await submit({ token: 'forged' })).status).toBe(404);
  expect(calls).toEqual([]);
});

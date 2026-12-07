/** @jest-environment node */
// jest.mock takes relative paths: the SWC transform rewrites @/ only in imports.
// The work-test API spends runs and submissions only on real attempts, keeps the hidden score
// to itself, and enforces the clock.
import { NextRequest } from 'next/server';

const DEV = '6f1c1d1e-0000-4000-8000-000000000001';
const MINUTE = 60_000;
let calls: unknown[][] = [];
let session: Record<string, unknown>;
let turnsLeft: number | null;

const variant = {
  fn_name: 'double',
  // Doubles numbers, except that negative numbers give 0: the quirk.
  oracle_js: "function probe(x) { return typeof x !== 'number' ? { error: 'input must be a number' } : { output: x < 0 ? 0 : x * 2 }; }",
  cases: [
    { args: [1], expected: 2, group: 'core', weight: 0.5, partial: true },
    { args: [2], expected: 4, group: 'core', weight: 0.5, partial: true },
    { args: [-1], expected: 0, group: 'negative', weight: 0.5, partial: false },
    { args: [0], expected: 0, group: 'negative', weight: 0.5, partial: false }, // an anchor plain doubling also passes
  ],
  submit_budget: 3,
  minutes: 45,
};

jest.mock('../lib/utils/ratelimit', () => ({ checkRateLimit: async () => ({ allowed: true }), getClientIP: () => '192.0.2.1' }));
jest.mock('../lib/supabase/server', () => {
  const query = (record: () => void) => {
    const q = { eq: () => q, is: () => q, then: (resolve: (r: unknown) => void) => (record(), resolve({ error: null })) };
    return q;
  };
  return {
    supabaseServer: {
      from: (table: string) => ({
        insert: async (row: unknown) => (calls.push(['insert', table, row]), { error: null }),
        update: (row: unknown) => query(() => calls.push(['update', table, row])),
      }),
      storage: {
        from: (bucket: string) => ({
          upload: async (path: string, _body: unknown, options: unknown) => (calls.push(['upload', bucket, path, options]), { error: null }),
        }),
      },
    },
  };
});
jest.mock('../lib/worktest/session', () => ({
  ...jest.requireActual('../lib/worktest/session'),
  loadTest: async (token: string) => (token === 'good' ? { developerId: DEV, session } : null),
  spendTurn: async (_id: string, kind: string) => (calls.push(['spendTurn', kind]), turnsLeft),
  viewOf: async (test: { session: { finished_at: string | null } }) => ({ finished: test.session.finished_at !== null }),
}));

import { POST as run } from '@/app/api/test/run/route';
import { POST as submit } from '@/app/api/test/submit/route';
import { POST as finish } from '@/app/api/test/finish/route';

const json = (path: string, body: unknown) =>
  new NextRequest(`https://www.authentyc.ai${path}`, { method: 'POST', body: JSON.stringify(body), headers: { 'content-type': 'application/json' } });
const startedAgo = (ms: number) => new Date(Date.now() - ms).toISOString();

beforeEach(() => {
  calls = [];
  turnsLeft = 1;
  session = { id: 'S1', started_at: startedAgo(MINUTE), runs_left: 2, submissions_left: 3, finished_at: null, variant };
});

describe('run', () => {
  it('runs the old code and spends one run', async () => {
    const response = await run(json('/api/test/run', { token: 'good', input: 21 }));
    expect(await response.json()).toEqual(expect.objectContaining({ output: 42, runsLeft: 1, submissionsLeft: 3 }));
    expect(calls).toEqual([
      ['spendTurn', 'run'],
      ['insert', 'test_events', { session_id: 'S1', kind: 'run', input: 21, output: 42 }],
    ]);
  });

  it('does not spend a run on an input the old code rejects', async () => {
    const response = await run(json('/api/test/run', { token: 'good', input: 'x' }));
    expect(response.status).toBe(400);
    expect((await response.json()).error).toBe('input must be a number');
    expect(calls).toEqual([]);
  });

  it('refuses without runs, after the time, after finishing, and with a forged link', async () => {
    session.runs_left = 0;
    expect((await run(json('/api/test/run', { token: 'good', input: 1 }))).status).toBe(429);
    session.runs_left = 2;
    session.started_at = startedAgo(46 * MINUTE);
    expect((await run(json('/api/test/run', { token: 'good', input: 1 }))).status).toBe(403);
    session.started_at = startedAgo(MINUTE);
    session.finished_at = startedAgo(0);
    expect((await run(json('/api/test/run', { token: 'good', input: 1 }))).status).toBe(409);
    expect((await run(json('/api/test/run', { token: 'forged', input: 1 }))).status).toBe(404);
    expect(calls).toEqual([]);
  });
});

describe('submit', () => {
  const code = 'function double(x) { return x * 2 }';

  it('answers with the count only and stores the discounted score', async () => {
    turnsLeft = 1; // this is the second submission
    const response = await submit(json('/api/test/submit', { token: 'good', code }));
    const body = await response.json();
    expect(body).toEqual(expect.objectContaining({ passed: 3, total: 4, submissionsLeft: 1 }));
    expect(body).not.toHaveProperty('score');
    // Core: 2 of 2 earn 0.5. The quirk group: 1 of 2 earns nothing. Second submission: 90%.
    expect(calls).toEqual([
      ['spendTurn', 'submit'],
      ['insert', 'test_events', { session_id: 'S1', kind: 'submit', code, passed: 3, total: 4, score: 45 }],
    ]);
  });

  it('gives full marks to the reference on the first submission', async () => {
    turnsLeft = 2;
    await submit(json('/api/test/submit', { token: 'good', code: 'function double(x) { return x < 0 ? 0 : x * 2 }' }));
    expect(calls[1]).toEqual(['insert', 'test_events', expect.objectContaining({ passed: 4, score: 100 })]);
  });

  it('does not spend a submission on code that does not load', async () => {
    const response = await submit(json('/api/test/submit', { token: 'good', code: 'function triple(x) { return 3 * x }' }));
    expect(response.status).toBe(400);
    expect((await response.json()).error).toMatch(/function named double/);
    expect(calls).toEqual([]);
  });

  it('accepts a submission in the grace minute, not after', async () => {
    session.started_at = startedAgo(45.5 * MINUTE);
    expect((await submit(json('/api/test/submit', { token: 'good', code }))).status).toBe(200);
    session.started_at = startedAgo(46.5 * MINUTE);
    expect((await submit(json('/api/test/submit', { token: 'good', code }))).status).toBe(403);
  });
});

describe('finish', () => {
  function send(fields: Record<string, string> = {}, audio: Blob | null = new Blob(['x'], { type: 'audio/webm;codecs=opus' })) {
    const form = new FormData();
    const base = { token: 'good', display_name: 'Rina', experience: '1-3', availability: 'full_time', expected_pay_usd: '2500', github: 'github.com/rina-dev/', consent: 'true' };
    for (const [key, value] of Object.entries({ ...base, ...fields })) form.set(key, value);
    if (audio) form.set('audio', audio, 'voice');
    return finish(new NextRequest('https://www.authentyc.ai/api/test/finish', { method: 'POST', body: form }));
  }

  it('stores the recording and profile, then closes the test', async () => {
    const response = await send();
    expect(await response.json()).toEqual({ finished: true });
    expect(calls).toEqual([
      ['upload', 'work-samples', `${DEV}.webm`, { contentType: 'audio/webm', upsert: true }],
      ['update', 'developers', expect.objectContaining({ display_name: 'Rina', expected_pay_usd: 2500, github_url: 'https://github.com/rina-dev' })],
      ['update', 'test_sessions', { finished_at: expect.any(String), audio_path: `${DEV}.webm` }],
    ]);
  });

  it('rejects a missing recording, a bad GitHub link, missing consent and a second finish', async () => {
    expect((await send({}, null)).status).toBe(400);
    expect((await send({ github: 'https://gitlab.com/rina' })).status).toBe(400);
    expect((await send({ consent: 'false' })).status).toBe(400);
    session.finished_at = startedAgo(0);
    expect((await send()).status).toBe(409);
    expect(calls).toEqual([]);
  });
});

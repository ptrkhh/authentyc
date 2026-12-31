/** @jest-environment node */
// jest.mock takes relative paths: the SWC transform rewrites @/ only in imports.
// LeetVibeCode practice: prompts and runs are counted only when they happen, the hidden tests and the
// old system's code never reach the player, and how the AI player did shows only when the player is done.
import { NextRequest } from 'next/server';

type Row = Record<string, unknown>;
let db: Record<string, Row[]>;
let replies: string[];
let asked: unknown; // the problem as the AI got it, and the page's language

const problem = {
  slug: 'double',
  title: 'Double It',
  difficulty: 'Easy',
  tags: ['hidden rules'],
  statement: 'Return twice `x`.',
  fn_name: 'double',
  params: ['x'],
  examples: [{ args: [2], expected: 4 }],
  // The unwritten rule: negative numbers give 0.
  cases: [
    { args: [1], expected: 2, group: 'core' },
    { args: [-1], expected: 0, group: 'negative' },
  ],
  oracle_js: "function probe(args) { const x = args[0]; return typeof x !== 'number' ? { error: 'x must be a number.' } : { output: x < 0 ? 0 : x * 2 }; }",
  probes: 2,
  lazy: { passed: 1, total: 2 },
  ai: { accepted: true, prompts: 2, probes: 1, wrong: 1 },
  published: true,
  publish_on: '2026-12-24',
};
const NAIVE = 'Done.\n```js\nfunction double(x) { return x * 2; }\n```';
const FIXED = 'Fixed.\n```js\nfunction double(x) { return x < 0 ? 0 : x * 2; }\n```';

let used: Record<string, number>;
jest.mock('../lib/utils/ratelimit', () => ({
  checkRateLimit: async (_ip: string, endpoint: string, limit: number) => ({ allowed: (used[endpoint] = (used[endpoint] ?? 0) + 1) <= limit }),
  getClientIP: () => '192.0.2.1',
}));
jest.mock('../lib/lvc/ai', () => {
  const actual = jest.requireActual('../lib/lvc/ai');
  return {
    ...actual,
    ask: async (...[problem, , , , , lang]: unknown[]) => {
      asked = { problem, lang };
      const reply = replies.shift();
      if (reply === 'daily limit') throw new actual.DailyLimit();
      if (!reply) throw new Error('The AI is unavailable (503).');
      return { reply, code: actual.extractCode(reply), tokens: 10 };
    },
  };
});
// An in-memory stand-in for the two tables, with the unique (player, problem) key.
jest.mock('../lib/supabase/server', () => ({
  supabaseServer: {
    from: (table: string) => {
      const where: Row = {};
      let write: { kind: 'insert' | 'update'; row: Row } | null = null;
      const run = (one: boolean) => {
        const rows = db[table];
        if (write?.kind === 'insert') {
          const row = write.row;
          if (rows.some((r) => r.player === row.player && r.problem === row.problem)) return { data: null, error: { code: '23505' } };
          rows.push({ id: `attempt-${rows.length + 1}`, ...structuredClone(row) });
          return { data: structuredClone(rows.at(-1)), error: null };
        }
        const hits = rows.filter((r) => Object.entries(where).every(([k, v]) => r[k] === v));
        if (write?.kind === 'update') hits.forEach((r) => Object.assign(r, structuredClone(write!.row)));
        return { data: structuredClone(one ? (hits[0] ?? null) : hits), error: null };
      };
      const q = {
        select: () => q,
        order: () => q,
        eq: (key: string, value: unknown) => ((where[key] = value), q),
        match: (values: Row) => (Object.assign(where, values), q),
        upsert: (row: Row) => ((write = { kind: 'insert', row }), q),
        insert: (row: Row) => ((write = { kind: 'insert', row }), q),
        update: (row: Row) => ((write = { kind: 'update', row }), q),
        single: async () => run(true),
        maybeSingle: async () => run(true),
        then: (resolve: (r: unknown) => void) => resolve(run(false)),
      };
      return q;
    },
  },
}));

import { POST } from '@/app/api/lvc/[action]/route';
import { aiIsOff, listProblems, loadAttempt, loadProblem, newToday, tryInput, viewOf, type Attempt } from '@/lib/lvc/play';
import { STRINGS } from '@/lib/lvc/strings';

let cookie = '';
async function move(action: string, body: Row = {}, country = '', lang = '') {
  const request = new NextRequest(`https://www.authentyc.ai/api/lvc/${action}`, {
    method: 'POST',
    body: JSON.stringify({ slug: 'double', ...body }),
    headers: { 'content-type': 'application/json', ...(cookie && { cookie: `lvc_player=${cookie}` }), ...(country && { 'x-vercel-ip-country': country }), ...(lang && { 'x-lang': lang }) },
  });
  const response = await POST(request, { params: Promise.resolve({ action }) });
  cookie = response.cookies.get('lvc_player')?.value ?? cookie;
  return { status: response.status, body: await response.json() };
}

beforeEach(() => {
  db = { lvc_problems: [structuredClone(problem)], lvc_attempts: [], rate_limits: [] };
  replies = [];
  cookie = '';
  used = {};
});

test('a first prompt makes a player, keeps the code and runs it on the examples, and shows nothing hidden', async () => {
  replies = [NAIVE];
  const { status, body } = await move('prompt', { prompt: 'Return the number times two.' });
  expect(body.error).toBeUndefined();
  expect(status).toBe(200);
  expect(cookie).toMatch(/^[0-9a-f-]{36}$/);
  expect(body).toMatchObject({ prompts: 1, code: 'function double(x) { return x * 2; }', done: false, ai: null, moves: 1, hidden: 2 });
  expect(body.turns).toEqual([{ prompt: 'Return the number times two.', reply: 'Done.' }]);
  expect(body.run.results.map((r: { passed: boolean }) => r.passed)).toEqual([true]);
  const sent = JSON.stringify(body);
  expect(sent).not.toContain('probe(');
  expect(sent).not.toContain('negative');
});

test('code, long prompts and AI failures cost nothing', async () => {
  replies = [NAIVE];
  expect((await move('prompt', { prompt: 'const y = x * 2; return y; if (x) { z++ }' })).status).toBe(400);
  expect((await move('prompt', { prompt: 'a'.repeat(801) })).status).toBe(400);
  expect(replies).toHaveLength(1); // the AI was not asked
  replies = [];
  jest.spyOn(console, 'error').mockImplementation(() => {});
  expect((await move('prompt', { prompt: 'Double it.' })).status).toBe(503);
  expect(db.lvc_attempts).toEqual([]);
});

const at = (time: string) => jest.spyOn(Date, 'now').mockReturnValue(Date.parse(`${new Date().toISOString().slice(0, 10)}T${time}Z`));

test('a refusal just after midnight can be from yesterday, so it does not switch the new day off', async () => {
  const clock = at('00:05:00');
  jest.spyOn(console, 'error').mockImplementation(() => {});
  replies = ['daily limit'];
  expect((await move('prompt', { prompt: 'Double it.' })).status).toBe(503);
  expect(await aiIsOff()).toBe(false);
  expect(db.lvc_attempts).toEqual([]);
  clock.mockRestore();
});

test('the daily limit says when the AI is back and costs nothing', async () => {
  const clock = at('12:00:00');
  replies = ['daily limit'];
  jest.spyOn(console, 'error').mockImplementation(() => {});
  const { status, body } = await move('prompt', { prompt: 'Double it.' });
  expect(status).toBe(503);
  expect(body).toMatchObject({ error: expect.stringMatching(/back at 00:00 UTC/), aiOff: true });
  expect(db.lvc_attempts).toEqual([]);
  // From now on nobody asks the AI again today, and running the old system still works.
  expect(await aiIsOff()).toBe(true);
  replies = [NAIVE];
  expect((await move('prompt', { prompt: 'Double it.' })).status).toBe(503);
  expect(replies).toHaveLength(1);
  expect((await move('try', { args: [-3] })).status).toBe(200);
  clock.mockRestore();
  db.rate_limits[0].window_start = '2026-01-01T00:00:00Z';
  expect(await aiIsOff()).toBe(false);
});

test('players in countries we do not serve get no cookie and store nothing', async () => {
  expect((await move('try', { args: [5] }, 'DE')).status).toBe(451);
  expect(cookie).toBe('');
  expect(db.lvc_attempts).toEqual([]);
  expect((await move('try', { args: [5] }, 'ID')).status).toBe(200);
});

test('runs of the old system: rejected inputs and repeats are free, and the cap holds', async () => {
  expect(await move('try', { args: ['2'.repeat(5_000)] })).toEqual({ status: 413, body: { error: 'That is too long. Make it shorter: this one was free.' } });
  expect((await move('try', { args: ['two'] })).body.error).toMatch(/rejects that input: x must be a number/);
  expect((await move('try', { args: [2] })).body.error).toMatch(/^That is example 1/);
  const first = await move('try', { args: [-3] });
  expect(first.body.tries).toEqual([{ args: [-3], expected: 0, prompt: 0 }]);
  expect((await move('try', { args: [-3] })).body.error).toMatch(/^You already ran that input/);
  expect((await move('try', { args: [5] })).status).toBe(200);
  expect((await move('try', { args: [7] })).status).toBe(429);
});

test('a wrong submission counts once per version of the code; Accepted shows the AI player', async () => {
  replies = [NAIVE, FIXED];
  await move('prompt', { prompt: 'Double it.' });
  const wrong = await move('submit');
  expect(wrong.body.submissions).toEqual([{ passed: 1, total: 2, prompt: 1 }]);
  expect(wrong.body.ai).toBeNull();
  expect((await move('submit')).status).toBe(409);
  await move('prompt', { prompt: 'Negative numbers give zero.' });
  const right = await move('submit');
  expect(right.body).toMatchObject({ accepted: true, done: true, lazy: problem.lazy, ai: { moves: 5 } });
  // Two prompts and two submissions here; the AI player's five are two prompts, a run, a wrong and a right submission.
  expect(right.body.moves).toBe(4);
  expect(await listProblems(cookie)).toMatchObject({ problems: [{ moves: 4, aiMoves: 5 }], solved: { count: 1, of: 1, beatAi: 1 } });
  expect((await move('prompt', { prompt: 'More.' })).status).toBe(409);
});

test('out of prompts shows the AI player; a stale write loses to the newer one', async () => {
  const p = (await loadProblem('double'))!;
  const fresh = await loadAttempt('6f1c1d1e-0000-4000-8000-000000000001', 'double');
  expect(viewOf(p, { ...fresh, prompts: 10 } as Attempt).ai).toEqual({ moves: 5 });
  expect('attempt' in (await tryInput(p, fresh, [5], STRINGS.en.errors))).toBe(true);
  expect(await tryInput(p, fresh, [6], STRINGS.en.errors)).toMatchObject({ status: 409 }); // `fresh` is now out of date
});

test('a player in Bahasa gets the title, the statement and the answers in Bahasa; the AI gets the English problem', async () => {
  db.lvc_problems[0].translations = { id: { title: 'Kali Dua', statement: 'Buat fungsi yang mengalikan `x` dengan dua.' } };
  replies = [NAIVE];
  const { body } = await move('prompt', { prompt: 'Kalikan dua.' }, '', 'id');
  expect(body).toMatchObject({ title: 'Kali Dua', statement: expect.stringMatching(/^Buat fungsi/), untranslated: false });
  expect(asked).toEqual({ problem: { title: 'Double It', statement: 'Return twice `x`.', fnName: 'double' }, lang: 'id' });
  expect((await move('try', { args: ['two'] }, '', 'id')).body.error).toBe('Sistem lama menolak input itu: x must be a number. Ubah dulu input-nya: run ini tidak dihitung.');
  expect((await move('prompt', { prompt: ' ' }, 'GB', 'id')).body.error).toBe('LeetVibeCode belum tersedia di negaramu.');
  // The same game in English.
  expect((await move('try', { args: [-3] })).body).toMatchObject({ title: 'Double It', untranslated: false, prompts: 1 });
});

test('a problem without a translation shows its English text in Bahasa, and says so', async () => {
  const p = (await loadProblem('double'))!;
  const fresh = await loadAttempt(undefined, 'double');
  expect(viewOf(p, fresh, 'id')).toMatchObject({ title: 'Double It', untranslated: true });
  expect(viewOf(p, fresh)).toMatchObject({ title: 'Double It', untranslated: false });
  expect(viewOf({ ...p, translations: { id: { title: 'Kali Dua' } } }, fresh, 'id')).toMatchObject({ title: 'Double It', statement: 'Return twice `x`.', untranslated: true });
  db.lvc_problems[0].title_id = 'Kali Dua'; // what the database makes of translations->id->>title
  expect((await listProblems(undefined, 'id')).problems[0].title).toBe('Kali Dua');
  expect((await listProblems(undefined)).problems[0]).toMatchObject({ title: 'Double It' });
});

test('the home page gets the problem that opened today, if one did', async () => {
  expect(await newToday()).toBeUndefined();
  db.lvc_problems.push({ ...problem, slug: 'fresh', title: 'Fresh Today', publish_on: new Date().toISOString().slice(0, 10) });
  expect(await newToday()).toMatchObject({ slug: 'fresh', title: 'Fresh Today' });
});

test('unpublished problems open by link on previews but not in production', async () => {
  db.lvc_problems[0].published = false;
  expect(await loadProblem('double')).not.toBeNull();
  process.env.VERCEL_ENV = 'production';
  try {
    expect(await loadProblem('double')).toBeNull();
  } finally {
    delete process.env.VERCEL_ENV;
  }
});

describe('solving by hand while the AI is off', () => {
  // Made up: negative numbers give 0, and numbers over 40 give 99.
  const byHand = {
    ...problem,
    starter: [-1],
    probes: 9,
    cases: [
      { args: [1], expected: 2, group: 'basic' },
      { args: [-444], expected: 0, group: 'negative' },
      { args: [-1], expected: 0, group: 'negative' },
      { args: [-3], expected: 0, group: 'negative' },
      { args: [-22], expected: 0, group: 'negative' },
      { args: [7000], expected: 99, group: 'big' },
      { args: [60], expected: 99, group: 'big' },
      { args: [500], expected: 99, group: 'big' },
    ],
    oracle_js: 'function probe(args) { const x = args[0]; return { output: x < 0 ? 0 : x > 40 ? 99 : x * 2 }; }',
  };
  const RIGHT = ['0', '99', '0', '99', '0'];
  const WRONG = ['0', '99', '0', '99', '1'];
  const aiGoesOff = () => db.rate_limits.push({ identifier: 'everyone', endpoint: 'lvc-ai-off', window_start: `${new Date().toISOString().slice(0, 10)}T00:00:00Z` });
  beforeEach(() => {
    db.lvc_problems = [structuredClone(byHand)];
    aiGoesOff();
  });

  test('opens five short hidden inputs from every rule, without the starter, their answers or the rule names', async () => {
    const before = await move('try', { args: [5] });
    expect(before.body.hand).toBeNull();
    const { body } = await move('hand');
    expect(body.hand).toEqual([[-3], [60], [-22], [500], [-444]]);
    expect(body).toMatchObject({ moves: 1, checks: [], byHand: null, submissions: [] }); // opening them is not a move
    expect(JSON.stringify(body)).not.toMatch(/99|negative|big|probe\(/);
    expect((await move('hand')).body.hand).toHaveLength(5); // a second tab
    expect(db.lvc_attempts[0].version).toBe(2);
  });

  test('the inputs stay closed while the AI works, and an open game can be finished after it is back', async () => {
    db.rate_limits = [];
    expect(await move('hand')).toMatchObject({ status: 409, body: { error: expect.stringMatching(/prompt it now/), aiOff: false } });
    expect(db.lvc_attempts).toEqual([]);
    aiGoesOff();
    await move('hand');
    db.rate_limits = [];
    expect((await move('hand', { answers: RIGHT })).body.byHand).toEqual({ moves: 1, prompts: 0 });
  });

  test('the old system does not run the five once they are open, in capitals or not', async () => {
    db.lvc_problems[0].cases = [...'abcde'].map((x) => ({ args: [x], expected: x, group: 'letters' }));
    db.lvc_problems[0].oracle_js = 'function probe(args) { return { output: args[0] }; }';
    expect((await move('try', { args: ['a'] })).status).toBe(200);
    await move('hand');
    for (const x of ['b', 'B']) expect(await move('try', { args: [x] })).toMatchObject({ status: 400, body: { error: expect.stringMatching(/free/) } });
    expect((await move('try', { args: ['x'] })).body.moves).toBe(2);
  });

  test('says how many are right, never which, and stops after three checks', async () => {
    await move('hand');
    expect(await move('hand', { answers: ['0', ' ', '0', '99', '0'] })).toMatchObject({ status: 400 });
    expect((await move('hand', { answers: ['0'] })).status).toBe(400);
    expect((await move('hand', { answers: WRONG })).body).toMatchObject({ checks: [4], moves: 1, byHand: null, submissions: [] });
    // Only the outcome is stored, never what the player typed: the privacy policy depends on it.
    expect(db.lvc_attempts[0].submissions).toEqual([{ passed: 0, total: 5, prompt: 0, hand: 0 }, { passed: 4, total: 5, prompt: 0, hand: 1 }]);
    await move('hand', { answers: WRONG });
    expect((await move('hand', { answers: WRONG })).body).toMatchObject({ checks: [4, 4, 4], moves: 3, done: false });
    expect((await move('hand', { answers: RIGHT })).status).toBe(429);
    // The next day the AI still takes prompts, and a check is not a submission of its code.
    db.rate_limits = [];
    replies = [NAIVE];
    await move('prompt', { prompt: 'Double it.' });
    expect((await move('submit')).body.submissions).toEqual([{ passed: 1, total: 8, prompt: 1 }]);
  });

  test('two checks at once count once', async () => {
    await move('hand');
    const [one, two] = await Promise.all([move('hand', { answers: WRONG }), move('hand', { answers: WRONG })]);
    expect([one.status, two.status].sort()).toEqual([200, 409]);
    expect(await move('hand', { answers: WRONG })).toMatchObject({ body: { checks: [4, 4] } });
  });

  test('is its own result, keeps its moves, and leaves Accepted open', async () => {
    await move('try', { args: [5] });
    await move('hand');
    const solved = await move('hand', { answers: RIGHT });
    expect(solved.body).toMatchObject({ byHand: { moves: 2, prompts: 0 }, accepted: false, done: false, ai: null });
    expect((await move('hand', { answers: RIGHT })).body.error).toMatch(/already solved/);
    db.rate_limits = [];
    replies = ['```js\nfunction double(x) { return x < 0 ? 0 : x > 40 ? 99 : x * 2; }\n```'];
    expect((await move('prompt', { prompt: 'Double it.' })).body).toMatchObject({ byHand: { moves: 2, prompts: 0 }, moves: 3 });
    expect(await listProblems(cookie)).toMatchObject({ problems: [{ moves: null, byHand: 2 }], solved: { count: 0, byHand: 1, beatAi: 0 } });
    expect((await move('submit')).body).toMatchObject({ accepted: true, byHand: null, moves: 4 });
    const list = await listProblems(cookie);
    expect(list).toMatchObject({ problems: [{ moves: 4 }], solved: { count: 1, byHand: 0 } });
    expect(list.problems[0].byHand).toBeUndefined();
  });

  test('reads lists and text without quotes or brackets', async () => {
    const lists = [['a b', 'c'], [1, 'E'], ['32', '4'], "it's", 12];
    db.lvc_problems[0].cases = [...lists.map((expected, i) => ({ args: [10 + i], expected, group: `g${i}` })), { args: [1], expected: [], group: 'g0' }];
    await move('hand');
    expect((await move('hand', { answers: ['a b , c', '[1, “E”]', '32,4', 'it’s', '13'] })).body.checks).toEqual([4]);
    expect((await move('hand', { answers: ['ab,c', '1,e', '324', '"it\'s"', '12'] })).body.checks).toEqual([4, 2]);
  });
});

test.each(['toString', 'constructor', '__proto__'])('there is no move called %s', async (action) => {
  expect((await move(action)).status).toBe(404);
});

test('one address gets enough prompts for every problem in a day, but not the whole AI, even with new cookies', async () => {
  used['/api/lvc/prompt'] = 59;
  replies = [NAIVE, NAIVE];
  expect((await move('prompt', { prompt: 'Return the number times two.' })).status).toBe(200);
  cookie = '';
  const { status, body } = await move('prompt', { prompt: 'Return the number times two.' });
  expect(status).toBe(429);
  expect(body.error).toMatch(/00:00 UTC/);
  expect(replies).toHaveLength(1);
});

test('measures the body it received, whatever length the request claims', async () => {
  const { status } = await move('try', { args: ['x'.repeat(60_000)] });
  expect(status).toBe(413);
});

test('a problem stays hidden until its day', async () => {
  const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
  // The fake database keeps the order it is given: newest first, as the query asks.
  db.lvc_problems = [2, 1, 0, -1].map((n) => ({ ...structuredClone(problem), slug: `day${n}`, publish_on: day(n) }));
  const { problems, next } = await listProblems(undefined);
  expect(problems.map((p) => [p.slug, p.isNew])).toEqual([['day0', true], ['day-1', false]]);
  expect(next).toBe(day(1));
  process.env.VERCEL_ENV = 'production';
  try {
    expect(await loadProblem('day1')).toBeNull();
    expect(await loadProblem('day0')).not.toBeNull();
  } finally {
    delete process.env.VERCEL_ENV;
  }
});

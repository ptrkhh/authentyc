// LeetVibeCode practice. The player prompts the built-in AI, which writes all the code; runs the old
// system on inputs of their choice to find the rules its statement leaves out; and submits to hidden
// tests. The old system's code and the hidden tests never leave the server; how an AI player did
// shows once the player is done.
import { supabaseServer } from '@/lib/supabase/server';
import { runCases, runOracle, type RunResult, type TestCase } from '@/lib/worktest/judge';
import { ask, DailyLimit, looksLikeCode, MAX_PROMPT_CHARS, type Turn } from './ai';

export const MAX_PROMPTS = 10;
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export type ProblemRow = {
  slug: string;
  title: string;
  difficulty: string;
  tags: string[];
  statement: string;
  fn_name: string;
  params: string[];
  examples: TestCase[];
  starter: unknown[] | null;
  cases: TestCase[];
  oracle_js: string;
  probes: number;
  lazy: { passed: number; total: number };
  ai: { accepted: boolean; prompts: number; probes: number; wrong: number };
  published: boolean;
  publish_on: string;
};
export type Submission = { passed: number; total: number; prompt: number };
export type Attempt = {
  id?: string;
  player: string;
  problem: string;
  code: string;
  history: Turn[];
  prompts: number;
  tokens: number;
  tries: TestCase[];
  run: RunResult | null;
  submissions: Submission[];
  accepted_at: string | null;
  version: number;
};
export type Outcome = { attempt: Attempt } | { error: string; status: number };

const today = () => new Date().toISOString().slice(0, 10);

export async function loadProblem(slug: string): Promise<ProblemRow | null> {
  const { data, error } = await supabaseServer.from('lvc_problems').select('*').eq('slug', slug).maybeSingle();
  if (error) throw error;
  // Unpublished and coming problems are for tests on previews.
  return data && ((data.published && data.publish_on <= today()) || process.env.VERCEL_ENV !== 'production') ? data : null;
}

/** The published problems, newest first, with the player's progress on each, and the day the next one comes. */
export async function listProblems(player: string | undefined) {
  const { data, error } = await supabaseServer
    .from('lvc_problems')
    .select('slug, title, difficulty, tags, publish_on')
    .eq('published', true)
    .order('publish_on', { ascending: false })
    .order('position');
  if (error) throw error;
  const all = data as Pick<ProblemRow, 'slug' | 'title' | 'difficulty' | 'tags' | 'publish_on'>[];
  const mine = new Map<string, string>();
  if (player && UUID.test(player)) {
    const { data: attempts, error: attemptsError } = await supabaseServer
      .from('lvc_attempts')
      .select('problem, accepted_at')
      .eq('player', player);
    if (attemptsError) throw attemptsError;
    for (const a of attempts) mine.set(a.problem, a.accepted_at ? 'Accepted' : 'Tried');
  }
  const day = today();
  return {
    problems: all.filter((p) => p.publish_on <= day).map((p) => ({ ...p, isNew: p.publish_on === day, status: mine.get(p.slug) })),
    next: all.filter((p) => p.publish_on > day).at(-1)?.publish_on,
  };
}

export async function loadAttempt(player: string | undefined, slug: string): Promise<Attempt> {
  if (player && UUID.test(player)) {
    const { data, error } = await supabaseServer.from('lvc_attempts').select('*').eq('player', player).eq('problem', slug).maybeSingle();
    if (error) throw error;
    if (data) return data;
  }
  return { player: player ?? '', problem: slug, code: '', history: [], prompts: 0, tokens: 0, tries: [], run: null, submissions: [], accepted_at: null, version: 0 };
}

const done = (a: Attempt) => a.accepted_at !== null || a.prompts >= MAX_PROMPTS;
const finished = (a: Attempt) => ({ error: a.accepted_at ? 'You already solved this problem.' : 'You have used all your prompts.', status: 409 });

/** Saves only if nobody saved since the attempt was read, so a second tab or a double click cannot overwrite. */
async function save(a: Attempt, changes: Partial<Attempt>): Promise<Outcome> {
  const row = { ...a, ...changes, version: a.version + 1, updated_at: new Date().toISOString() };
  const { data, error } =
    a.version === 0
      ? await supabaseServer.from('lvc_attempts').insert(row).select().single()
      : await supabaseServer.from('lvc_attempts').update(row).eq('id', a.id).eq('version', a.version).select().maybeSingle();
  if (error && error.code !== '23505') throw error;
  return data ? { attempt: data } : { error: 'This problem changed in another tab. Reload the page to continue.', status: 409 };
}

/** Practice inputs are small, so its code gets less time than the scored challenge's: 1 second a test, 5 in all. */
const judge = (p: ProblemRow, code: string, cases: TestCase[]) => runCases(code, p.fn_name, cases, 1_000, 5_000);
/** The code's results on everything the player can see: the examples and their own inputs. */
const check = (p: ProblemRow, code: string, tries: TestCase[]) => (code ? judge(p, code, [...p.examples, ...tries]) : null);

export async function prompt(p: ProblemRow, a: Attempt, text: string): Promise<Outcome> {
  text = text.trim();
  if (done(a)) return finished(a);
  if (!text) return { error: 'Write a prompt first.', status: 400 };
  if (text.length > MAX_PROMPT_CHARS) return { error: `A prompt can be at most ${MAX_PROMPT_CHARS} characters.`, status: 400 };
  if (looksLikeCode(text)) return { error: 'That looks like code. Say what you want in words: the AI writes the code.', status: 400 };
  let answer;
  try {
    answer = await ask({ title: p.title, statement: p.statement, fnName: p.fn_name }, a.code, a.history, text);
  } catch (error) {
    console.error('[lvc/prompt] the AI failed', error);
    if (error instanceof DailyLimit) {
      return { error: 'The free AI has written all it can today. It is back at 00:00 UTC, and your progress is saved. You keep this prompt.', status: 503 };
    }
    return { error: 'The AI did not answer. Try again in a minute: you keep this prompt.', status: 503 };
  }
  const code = answer.code ?? a.code;
  return save(a, {
    code,
    history: [...a.history, { prompt: text, reply: answer.reply }],
    prompts: a.prompts + 1,
    tokens: a.tokens + answer.tokens,
    run: await check(p, code, a.tries),
  });
}

/** Runs the old system on the player's input. Inputs it rejects, and repeats, are free. */
export async function tryInput(p: ProblemRow, a: Attempt, args: unknown): Promise<Outcome> {
  if (done(a)) return finished(a);
  const key = JSON.stringify(args);
  const seen = [...p.examples, ...a.tries].findIndex((c) => JSON.stringify(c.args) === key);
  if (seen >= 0) return { error: seen < p.examples.length ? `That is example ${seen + 1}, which you can see below. Change it first.` : 'You already ran that input. Change it first.', status: 400 };
  if (a.tries.length >= p.probes) return { error: 'You have used all your runs of the old system.', status: 429 };
  const result = await runOracle(p.oracle_js, args);
  if ('error' in result) return { error: `The old system rejects that input: ${result.error} This run was free.`, status: 400 };
  const tries = [...a.tries, { args: args as unknown[], expected: result.output }];
  return save(a, { tries, run: await check(p, a.code, tries) });
}

export async function submit(p: ProblemRow, a: Attempt): Promise<Outcome> {
  if (a.accepted_at) return finished(a);
  if (!a.code) return { error: 'Prompt the AI for code first.', status: 409 };
  if (a.submissions.at(-1)?.prompt === a.prompts) return { error: 'You already submitted this code. Prompt the AI to change it first.', status: 409 };
  const { loadError, results } = await judge(p, a.code, p.cases);
  if (loadError) return { error: `The code does not run (${loadError}), so this submission was not counted.`, status: 400 };
  const passed = results.filter((r) => r.passed).length;
  return save(a, {
    submissions: [...a.submissions, { passed, total: results.length, prompt: a.prompts }],
    accepted_at: passed === results.length ? new Date().toISOString() : null,
  });
}

/** What the player sees: never the old system's code or the hidden tests. */
export function viewOf(p: ProblemRow, a: Attempt) {
  return {
    slug: p.slug,
    title: p.title,
    difficulty: p.difficulty,
    tags: p.tags,
    statement: p.statement,
    params: p.params,
    examples: p.examples,
    starter: p.starter,
    tries: a.tries,
    maxTries: p.probes,
    run: a.run,
    code: a.code,
    // The code shows on its own, so replies keep only their words.
    turns: a.history.map((t) => ({ prompt: t.prompt, reply: t.reply.replace(/```[\s\S]*?(```|$)/g, '').trim() })),
    prompts: a.prompts,
    maxPrompts: MAX_PROMPTS,
    submissions: a.submissions,
    hidden: p.cases.length,
    accepted: a.accepted_at !== null,
    done: done(a),
    lazy: p.lazy,
    lines: done(a) ? { ai: p.ai } : null,
  };
}
export type View = ReturnType<typeof viewOf>;

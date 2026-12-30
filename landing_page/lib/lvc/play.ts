// LeetVibeCode practice. The player prompts the built-in AI, which writes all the code; runs the old
// system on inputs of their choice to find the rules its statement leaves out; and submits to hidden
// tests. The old system's code and the hidden tests never leave the server; how an AI player did
// shows once the player is done.
import { supabaseServer } from '@/lib/supabase/server';
import { runCases, runOracle, type RunResult, type TestCase } from '@/lib/worktest/judge';
import { ask, DailyLimit, looksLikeCode, MAX_PROMPT_CHARS, type Turn } from './ai';

export const MAX_PROMPTS = 10;
const HAND_INPUTS = 5;
const HAND_CHECKS = 3;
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
  cases: (TestCase & { group?: string })[];
  oracle_js: string;
  probes: number;
  lazy: { passed: number; total: number; plain?: unknown }; // plain: what the statement alone promises for the starter
  ai: { accepted: boolean; prompts: number; probes: number; wrong: number };
  published: boolean;
  publish_on: string;
};
/** `hand` marks solving by hand: 0 when the player opened the inputs, which is no move, then the moves so far at each check. */
export type Submission = { passed: number; total: number; prompt: number; hand?: number };
export type Attempt = {
  id?: string;
  player: string;
  problem: string;
  code: string;
  history: Turn[];
  prompts: number;
  tokens: number;
  tries: (TestCase & { prompt?: number })[]; // prompt: how many prompts came before it
  run: RunResult | null;
  submissions: Submission[];
  accepted_at: string | null;
  version: number;
};
export type Outcome = { attempt: Attempt } | { error: string; status: number; aiOff?: boolean };

const today = () => new Date().toISOString().slice(0, 10);
/** The day the next problem comes. `all` is newest first. */
const nextDay = (all: Pick<ProblemRow, 'publish_on'>[], day: string) => all.filter((p) => p.publish_on > day).at(-1)?.publish_on;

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
    .select('slug, title, difficulty, tags, publish_on, ai')
    .eq('published', true)
    .order('publish_on', { ascending: false })
    .order('position');
  if (error) throw error;
  const all = data as Pick<ProblemRow, 'slug' | 'title' | 'difficulty' | 'tags' | 'publish_on' | 'ai'>[];
  const mine = new Map<string, { moves: number | null; byHand?: number }>(); // moves is null while it is not accepted
  if (player && UUID.test(player)) {
    const { data: attempts, error: attemptsError } = await supabaseServer
      .from('lvc_attempts')
      .select('problem, accepted_at, prompts, tries, submissions')
      .eq('player', player);
    if (attemptsError) throw attemptsError;
    for (const a of attempts) mine.set(a.problem, a.accepted_at ? { moves: movesOf(a) } : { moves: null, byHand: solvedByHand(a)?.moves });
  }
  const day = today();
  const problems = all
    .filter((p) => p.publish_on <= day)
    .map(({ ai, publish_on, ...p }) => ({ ...p, isNew: publish_on === day, ...mine.get(p.slug), aiMoves: aiMoves({ ai }) }));
  const newest = problems.slice(0, 7);
  const accepted = newest.filter((p) => p.moves);
  return {
    problems,
    solved: {
      count: accepted.length,
      byHand: newest.filter((p) => p.byHand).length,
      of: newest.length,
      beatAi: accepted.filter((p) => p.aiMoves === null || p.moves! < p.aiMoves).length,
    },
    next: nextDay(all, day),
  };
}

/** The problems anyone can open today, for the sitemap. */
export async function openProblems() {
  const { data, error } = await supabaseServer.from('lvc_problems').select('slug, publish_on').eq('published', true).lte('publish_on', today()).order('publish_on', { ascending: false });
  if (error) throw error;
  return data as Pick<ProblemRow, 'slug' | 'publish_on'>[];
}

/** The problem that opened today, if one did. */
export async function newToday() {
  const { data, error } = await supabaseServer.from('lvc_problems').select('slug, title').eq('published', true).eq('publish_on', today()).order('position');
  if (error) throw error;
  return data[0] as Pick<ProblemRow, 'slug' | 'title'> | undefined;
}

/** The day the next problem comes, if one is scheduled. */
export async function nextProblemDay() {
  const { data, error } = await supabaseServer.from('lvc_problems').select('publish_on').eq('published', true).order('publish_on', { ascending: false });
  if (error) throw error;
  return nextDay(data, today());
}

/** How long until a day starts: at 00:00 UTC, 07:00 in Jakarta. */
export function timeUntil(day: string) {
  const hours = Math.ceil((Date.parse(day) - Date.now()) / 3_600_000);
  return hours <= 1 ? 'less than an hour' : hours <= 48 ? `${hours} hours` : `${Math.ceil(hours / 24)} days`;
}

export async function loadAttempt(player: string | undefined, slug: string): Promise<Attempt> {
  if (player && UUID.test(player)) {
    const { data, error } = await supabaseServer.from('lvc_attempts').select('*').eq('player', player).eq('problem', slug).maybeSingle();
    if (error) throw error;
    if (data) return data;
  }
  return { player: player ?? '', problem: slug, code: '', history: [], prompts: 0, tokens: 0, tries: [], run: null, submissions: [], accepted_at: null, version: 0 };
}

type Played = Pick<Attempt, 'prompts' | 'tries' | 'submissions'>;
const codeSubmissions = (a: Attempt) => a.submissions.filter((s) => s.hand === undefined);
const handOpened = (a: Attempt) => a.submissions.some((s) => s.hand === 0);
const handChecks = (a: Pick<Attempt, 'submissions'>) => a.submissions.filter((s) => s.hand);
/** The moves and prompts it took to solve by hand: a later prompt or run does not change them. */
function solvedByHand(a: Pick<Attempt, 'submissions'>) {
  const solved = handChecks(a).find((s) => s.passed === s.total);
  return solved ? { moves: solved.hand!, prompts: solved.prompt } : null;
}
/** Every run, prompt, submission and check by hand is one move, and the fewest moves win. */
const movesOf = (a: Played) => a.prompts + a.tries.length + a.submissions.filter((s) => s.hand !== 0).length;
/** Its last submission is the accepted one, or none was. */
const aiMoves = ({ ai }: Pick<ProblemRow, 'ai'>) => (ai.accepted ? ai.prompts + ai.probes + ai.wrong + 1 : null);

const AI_OFF = 'The free AI has written all it can today. It is back at 00:00 UTC, and your progress is saved.';
/** One row a day in rate_limits turns the AI off for everyone until 00:00 UTC. Insert it by hand to stop the AI at once. */
const aiOffToday = () => ({ identifier: 'everyone', endpoint: 'lvc-ai-off', window_start: `${today()}T00:00:00Z` });
export async function aiIsOff(): Promise<boolean> {
  const { data, error } = await supabaseServer.from('rate_limits').select('endpoint').match(aiOffToday()).maybeSingle();
  if (error) console.error('[lvc] could not read whether the AI is off', error);
  return Boolean(data);
}

const done = (a: Attempt) => a.accepted_at !== null || a.prompts >= MAX_PROMPTS;
const finished = (a: Attempt) => ({ error: done(a) && !a.accepted_at ? 'You have used all your prompts.' : 'You already solved this problem. Reload the page to see your result.', status: 409 });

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

/** Practice inputs are small, so its code gets less time than the scored challenge's. Endless loops spend the month's processor time. */
const judge = (p: ProblemRow, code: string, cases: TestCase[]) => runCases(code, p.fn_name, cases, 500, 2_000);
/** The code's results on everything the player can see: the examples and their own inputs. */
const check = (p: ProblemRow, code: string, tries: TestCase[]) => (code ? judge(p, code, [...p.examples, ...tries]) : null);

export async function prompt(p: ProblemRow, a: Attempt, text: string): Promise<Outcome> {
  text = text.trim();
  if (done(a)) return finished(a);
  if (!text) return { error: 'Write a prompt first.', status: 400 };
  if (text.length > MAX_PROMPT_CHARS) return { error: `A prompt can be at most ${MAX_PROMPT_CHARS} characters.`, status: 400 };
  if (looksLikeCode(text)) return { error: 'That looks like code. Say what you want in words: the AI writes the code.', status: 400 };
  if (await aiIsOff()) return { error: `${AI_OFF} You keep this prompt.`, status: 503, aiOff: true };
  let answer;
  try {
    answer = await ask({ title: p.title, statement: p.statement, fnName: p.fn_name }, a.code, a.history, text);
  } catch (error) {
    console.error('[lvc/prompt] the AI failed', error);
    // Just after 00:00 UTC a refusal can still be yesterday's: it must not switch the new day off.
    if (error instanceof DailyLimit && Date.now() % 86_400_000 > 600_000) {
      const { error: unsaved } = await supabaseServer.from('rate_limits').upsert({ ...aiOffToday(), request_count: 1 }, { onConflict: 'identifier,endpoint,window_start' });
      if (unsaved) console.error('[lvc] could not save that the AI is off', unsaved);
      return { error: `${AI_OFF} You keep this prompt.`, status: 503, aiOff: true };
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
  // Many old systems treat capitals and small letters alike.
  if (handOpened(a) && handCases(p).some((c) => JSON.stringify(c.args).toLowerCase() === key.toLowerCase())) {
    return { error: 'That is one of the 5 inputs to predict by hand, so the old system does not run it. Try another input: this one was free.', status: 400 };
  }
  if (a.tries.length >= p.probes) return { error: 'You have used all your runs of the old system.', status: 429 };
  const result = await runOracle(p.oracle_js, args);
  if ('error' in result) return { error: `The old system rejects that input: ${result.error} This run was free.`, status: 400 };
  const tries = [...a.tries, { args: args as unknown[], expected: result.output, prompt: a.prompts }];
  return save(a, { tries, run: await check(p, a.code, tries) });
}

export async function submit(p: ProblemRow, a: Attempt): Promise<Outcome> {
  if (a.accepted_at) return finished(a);
  if (!a.code) return { error: 'Prompt the AI for code first.', status: 409 };
  if (codeSubmissions(a).at(-1)?.prompt === a.prompts) return { error: 'You already submitted this code. Prompt the AI to change it first.', status: 409 };
  const { loadError, results } = await judge(p, a.code, p.cases);
  if (loadError) return { error: `The code does not run (${loadError}), so this submission was not counted.`, status: 400 };
  const passed = results.filter((r) => r.passed).length;
  return save(a, {
    submissions: [...a.submissions, { passed, total: results.length, prompt: a.prompts }],
    accepted_at: passed === results.length ? new Date().toISOString() : null,
  });
}

/** Nobody should have to write JSON on a phone: quotes, brackets and spaces around commas don't count. */
const plain = (answer: string) => answer.replace(/["“”„[\]]/g, '').replace(/[‘’]/g, "'").split(',').map((part) => part.trim()).join();

/**
 * The hidden tests to predict by hand, the same for every player: one from each hidden rule in turn, shortest first.
 * Not the starter, which most players run first, and no empty answers, which look like forgotten ones.
 */
function handCases(p: ProblemRow): TestCase[] {
  const size = (c: TestCase) => JSON.stringify([c.args, c.expected]).length;
  const useful = p.cases.filter((c) => c.group !== 'basic' && plain(JSON.stringify(c.expected)) && JSON.stringify(c.args) !== JSON.stringify(p.starter));
  const rules = Object.values(Object.groupBy(useful, (c) => c.group ?? '')).map((cases) => cases!.sort((a, b) => size(a) - size(b)));
  return Array.from({ length: HAND_INPUTS }, (_, i) => rules.flatMap((cases) => cases[i] ?? [])).flat().slice(0, HAND_INPUTS);
}

/** Solving by hand, for when the AI is off: opens the inputs, then checks the player's answers. The answers are not stored. */
export async function byHand(p: ProblemRow, a: Attempt, answers?: string[]): Promise<Outcome> {
  if (done(a) || solvedByHand(a)) return finished(a);
  const entry = { passed: 0, total: HAND_INPUTS, prompt: a.prompts, hand: 0 };
  if (!handOpened(a)) {
    if (!(await aiIsOff())) return { error: 'The AI is back, so you can prompt it now.', status: 409, aiOff: false };
    return save(a, { submissions: [...a.submissions, entry] });
  }
  if (!answers) return { attempt: a }; // opened in another tab
  if (handChecks(a).length >= HAND_CHECKS) return { error: 'You have used all your checks.', status: 429 };
  if (answers.length !== HAND_INPUTS || answers.some((answer) => !answer.trim())) return { error: `Fill in all ${HAND_INPUTS} answers first. This was free.`, status: 400 };
  const passed = handCases(p).filter((c, i) => plain(answers[i]) === plain(JSON.stringify(c.expected))).length;
  return save(a, { submissions: [...a.submissions, { ...entry, passed, hand: movesOf(a) + 1 }] });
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
    submissions: codeSubmissions(a),
    hand: handOpened(a) ? handCases(p).map((c) => c.args) : null,
    checks: handChecks(a).map((s) => s.passed),
    maxChecks: HAND_CHECKS,
    byHand: a.accepted_at ? null : solvedByHand(a), // Accepted is the better result
    hidden: p.cases.length,
    accepted: a.accepted_at !== null,
    done: done(a),
    lazy: p.lazy,
    moves: movesOf(a),
    ai: done(a) ? { moves: aiMoves(p) } : null, // moves is null if the AI player did not solve it
  };
}
export type View = ReturnType<typeof viewOf>;

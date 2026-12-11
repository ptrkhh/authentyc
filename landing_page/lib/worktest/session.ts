/**
 * The probe-and-build work test. The developer gets an incomplete brief and a limited number of
 * runs of a hidden reference implementation (the variant's oracle) on inputs of their choice,
 * then submits code that is judged on hidden cases. The best submission counts; each
 * resubmission is discounted. Developers see only "n of N passed" until they finish.
 */

import type { Site } from '@/lib/constants';
import { supabaseServer } from '@/lib/supabase/server';
import type { CaseResult, TestCase } from './judge';
import { developerIdFromToken } from './token';

/**
 * A hidden case. `weight` is the weight of the case's whole group, and the weights of all groups
 * sum to 1. A partial group earns weight/n for each passing case; any other group (a quirk of
 * the old code) earns its weight only if every one of its cases passes.
 */
export type Case = TestCase & { group: string; weight: number; partial: boolean };

export type Variant = {
  id: string;
  brief: string;
  fn_name: string;
  oracle_js: string;
  cases: Case[];
  run_budget: number;
  submit_budget: number;
  minutes: number;
  paste_baseline: number | null;
  agent_baseline: number | null;
};

export type Session = {
  id: string;
  started_at: string;
  runs_left: number;
  submissions_left: number;
  audio_path: string | null;
  finished_at: string | null;
  score: number | null;
  variant: Variant;
};

export type Developer = { site: Site; nickname: string | null; profile_consent_version: string | null };
export type Test = { developerId: string; developer: Developer; session: Session | null };

/** Score factor for the 1st, 2nd and 3rd submission. */
export const SUBMIT_FACTOR = [1, 0.9, 0.8];
/** A submission sent just before time runs out is still accepted. */
export const SUBMIT_GRACE_MS = 60_000;

/** 0 to 100. `submission` counts from 0. */
export function score(cases: Case[], results: CaseResult[], submission: number): number {
  const groups = new Map<string, { weight: number; partial: boolean; n: number; passed: number }>();
  cases.forEach((c, i) => {
    const g = groups.get(c.group) ?? { weight: c.weight, partial: c.partial, n: 0, passed: 0 };
    g.n += 1;
    if (results[i]?.passed) g.passed += 1;
    groups.set(c.group, g);
  });
  let total = 0;
  for (const g of groups.values()) total += g.partial ? (g.weight * g.passed) / g.n : g.passed === g.n ? g.weight : 0;
  return Math.round(total * SUBMIT_FACTOR[submission] * 1000) / 10;
}

/** The developer and their test session behind a test link, or null if the link is fake or the developer was deleted. */
export async function loadTest(token: string): Promise<Test | null> {
  const developerId = developerIdFromToken(token);
  if (!developerId) return null;
  const [developer, session] = await Promise.all([
    supabaseServer.from('developers').select('site, nickname, profile_consent_version').eq('id', developerId).maybeSingle(),
    supabaseServer
      .from('test_sessions')
      .select('id, started_at, runs_left, submissions_left, audio_path, finished_at, score, variant:test_variants(*)')
      .eq('developer_id', developerId)
      .maybeSingle(),
  ]);
  if (developer.error) throw developer.error;
  if (session.error) throw session.error;
  if (!developer.data) return null;
  return { developerId, developer: developer.data as Developer, session: session.data as unknown as Session | null };
}

/** Spreads developers over the active variants, the same way every time. */
async function chooseVariant(developerId: string) {
  const { data, error } = await supabaseServer
    .from('test_variants')
    .select('id, run_budget, submit_budget, minutes')
    .eq('active', true)
    .order('id');
  if (error) throw error;
  if (!data.length) throw new Error('No active test variant');
  return data[parseInt(developerId.slice(0, 8), 16) % data.length];
}

/** Starts the clock. Starting again keeps the first session. */
export async function startTest(developerId: string): Promise<void> {
  const variant = await chooseVariant(developerId);
  const { error } = await supabaseServer.from('test_sessions').insert({
    developer_id: developerId,
    variant_id: variant.id,
    runs_left: variant.run_budget,
    submissions_left: variant.submit_budget,
  });
  if (error && error.code !== '23505') throw error;
}

/** Uses one run or submission. Returns how many are left, or null if none were left or the test is finished. */
export async function spendTurn(sessionId: string, kind: 'run' | 'submit'): Promise<number | null> {
  const { data, error } = await supabaseServer.rpc('use_turn', { p_session: sessionId, p_kind: kind });
  if (error) throw error;
  return data as number | null;
}

export const deadline = (s: Session) => Date.parse(s.started_at) + s.variant.minutes * 60_000;

export function statusOf(s: Session, now = Date.now()) {
  return {
    runsLeft: s.runs_left,
    submissionsLeft: s.submissions_left,
    secondsLeft: Math.max(0, Math.floor((deadline(s) - now) / 1000)),
    finished: s.finished_at !== null,
  };
}

export type Status = ReturnType<typeof statusOf>;
export type RunEvent = { input: unknown; output: unknown };
export type SubmitEvent = { passed: number; total: number };
export type Result = { score: number; pasteBaseline: number | null; agentBaseline: number | null };

/** The best submission counts; no submission scores 0. */
export const bestScore = (scores: number[]) => Math.max(0, ...scores);

/** What the developer may see of their test. Never the oracle, the cases or the score before they finish. */
export type TestView =
  | { started: false; minutes: number; runBudget: number; submitBudget: number }
  | {
      started: true;
      brief: string;
      fnName: string;
      status: Status;
      runs: RunEvent[];
      submissions: SubmitEvent[];
      result: Result | null;
      site: Site;
      /** On the public leaderboard under this name; null if not on it. */
      nickname: string | null;
      /** Employers can see the profile and the test (from January 2027). */
      openToWork: boolean;
    };

export async function viewOf(test: Test): Promise<TestView> {
  const s = test.session;
  if (!s) {
    const v = await chooseVariant(test.developerId);
    return { started: false, minutes: v.minutes, runBudget: v.run_budget, submitBudget: v.submit_budget };
  }
  const { data, error } = await supabaseServer
    .from('test_events')
    .select('kind, input, output, passed, total, score')
    .eq('session_id', s.id)
    .order('id');
  if (error) throw error;
  const submits = data.filter((e) => e.kind === 'submit');
  return {
    started: true,
    brief: s.variant.brief,
    fnName: s.variant.fn_name,
    status: statusOf(s),
    runs: data.filter((e) => e.kind === 'run').map((e) => ({ input: e.input, output: e.output })),
    submissions: submits.map((e) => ({ passed: e.passed, total: e.total })),
    result: s.finished_at
      ? {
          score: s.score ?? bestScore(submits.map((e) => e.score)),
          pasteBaseline: s.variant.paste_baseline,
          agentBaseline: s.variant.agent_baseline,
        }
      : null,
    site: test.developer.site,
    nickname: test.developer.nickname,
    openToWork: test.developer.profile_consent_version !== null && s.audio_path !== null,
  };
}

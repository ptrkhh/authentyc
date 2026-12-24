/**
 * Work-test judge: runs a developer's JavaScript in a QuickJS WebAssembly sandbox inside our
 * server function. The sandbox has no network, filesystem, timers or Node APIs.
 * Expected values never enter the sandbox, so code there cannot read or fake the answers:
 * it only returns outputs, and the host compares them.
 */

import { once } from 'node:events';
import { join } from 'node:path';
import { Worker } from 'node:worker_threads';

/** `argsJs` is a JS expression that builds the argument array inside the sandbox, for inputs too big to store. */
export type TestCase = { args?: unknown[]; argsJs?: string; expected: unknown };
export type CaseResult = { passed: boolean; output?: string; error?: string };
export type RunResult = { loadError: string | null; results: CaseResult[] };

const LOAD_MS = 2_000;
const TOTAL_MS = 20_000;
const START_MS = 10_000;
// A stuck sandbox cannot stop itself; this long after its time limit, its thread is ended.
const GRACE_MS = 250;
const OUTPUT_CHARS = 500;
const TOO_LONG = 'Stopped: took too long (a slow algorithm or an endless loop).';

/** True when `actual` contains `expected`: arrays match in length and order, extra object keys are ignored. */
export function matches(expected: unknown, actual: unknown): boolean {
  if (Array.isArray(expected)) {
    return Array.isArray(actual) && actual.length === expected.length && expected.every((e, i) => matches(e, actual[i]));
  }
  if (expected !== null && typeof expected === 'object') {
    if (actual === null || typeof actual !== 'object' || Array.isArray(actual)) return false;
    return Object.entries(expected).every(([key, e]) => matches(e, (actual as Record<string, unknown>)[key]));
  }
  return Object.is(expected, actual);
}

// Each sandbox may take 128 MB, so more than this at once could use up the server's memory; the rest wait.
const MAX_RUNNING = 8;
let running = 0;
const waiting: (() => void)[] = [];

type Reply = { value?: unknown; error?: string };
type Run = (src: string, ms: number) => Promise<Reply>;

/** Gives `work` a fresh sandbox in its own thread, for at most `totalMs`, then ends the thread. */
async function inThread<T>(work: (run: Run) => Promise<T>, totalMs: number): Promise<T> {
  const worker = new Worker(join(process.cwd(), 'lib/worktest/judge-worker.mjs'));
  worker.on('error', () => {}); // `once` below reports it; without a listener it would crash the server
  const next = async (ms: number) => (await once(worker, 'message', { signal: AbortSignal.timeout(ms) }))[0];
  try {
    await next(START_MS);
    let end = Date.now() + totalMs;
    return await work(async (src, ms): Promise<Reply> => {
      const left = Math.min(ms, end - Date.now());
      if (left <= 0) return { error: 'Not run: the time limit for all tests was used up.' };
      worker.postMessage({ src, ms: left });
      try {
        return await next(left + GRACE_MS);
      } catch {
        end = 0; // the thread is stuck or gone, so nothing else can run in it
        return { error: TOO_LONG };
      }
    });
  } finally {
    await worker.terminate();
  }
}

/** The same, once there is a free place. */
async function withSandbox<T>(work: (run: Run) => Promise<T>, totalMs = TOTAL_MS): Promise<T> {
  if (running < MAX_RUNNING) running++;
  else await new Promise<void>((start) => waiting.push(start));
  try {
    return await inThread(work, totalMs);
  } finally {
    const next = waiting.shift(); // it takes over this place, so the count stays
    if (next) next();
    else running--;
  }
}

/**
 * Loads `code`, then calls `fnName(...args)` once per case, in order, each under its own time limit.
 * Callers that show outputs to the developer must put those cases first: a later case could
 * otherwise return data the code saved from an earlier, hidden case.
 */
export function runCases(code: string, fnName: string, cases: TestCase[], caseMs = 3_000, totalMs = TOTAL_MS): Promise<RunResult> {
  return withSandbox(async (run): Promise<RunResult> => {
    // AI tools often add `export`; plain scripts cannot have it.
    const source = code.replace(/^(\s*)export\s+(default\s+)?/gm, '$1');
    const load = await run(`${source}\n;typeof ${fnName} === 'function'`, LOAD_MS);
    if (load.error) return { loadError: load.error, results: [] };
    if (load.value !== true) return { loadError: `Your code must define a function named ${fnName}.`, results: [] };

    const judge = async (c: TestCase): Promise<CaseResult> => {
      const args = c.argsJs ?? JSON.stringify(c.args ?? []);
      const r = await run(`JSON.stringify({ v: ${fnName}(...${args}) })`, caseMs);
      if (r.error) return { passed: false, error: r.error };
      if (typeof r.value !== 'string') return { passed: false, error: 'The return value is not plain data.' };
      let actual: unknown;
      try {
        actual = (JSON.parse(r.value) as { v?: unknown }).v;
      } catch {
        return { passed: false, error: 'The return value is not plain data.' };
      }
      const output = actual === undefined ? 'undefined' : JSON.stringify(actual);
      return { passed: matches(c.expected, actual), output: output.slice(0, OUTPUT_CHARS) };
    };
    const results: CaseResult[] = [];
    for (const c of cases) results.push(await judge(c));
    return { loadError: null, results };
  }, totalMs);
}

export type OracleResult = { error: string } | { output: unknown };

/**
 * Runs a test variant's oracle (our own code, which defines `probe(input)`) on one input sent by
 * the candidate. Sandboxed anyway, so a strange input cannot hang or crash the server.
 * Throws if the oracle itself fails: that is our bug, not the candidate's.
 */
export function runOracle(oracleJs: string, input: unknown): Promise<OracleResult> {
  return withSandbox(async (run) => {
    const r = await run(`${oracleJs}\n;JSON.stringify(probe(${JSON.stringify(input) ?? 'undefined'}))`, LOAD_MS);
    if (r.error || typeof r.value !== 'string') throw new Error(`Oracle failed: ${r.error ?? 'no result'}`);
    return JSON.parse(r.value) as OracleResult;
  });
}

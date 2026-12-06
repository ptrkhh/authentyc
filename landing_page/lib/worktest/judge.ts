/**
 * Work-test judge: runs a worker's JavaScript in a QuickJS WebAssembly sandbox inside our
 * server function. The sandbox has no network, filesystem, timers or Node APIs.
 * Expected values never enter the sandbox, so code there cannot read or fake the answers:
 * it only returns outputs, and the host compares them.
 */

import { newQuickJSWASMModuleFromVariant, shouldInterruptAfterDeadline } from 'quickjs-emscripten-core';
import variant from '@jitl/quickjs-singlefile-cjs-release-sync';

/** `argsJs` is a JS expression that builds the argument array inside the sandbox, for inputs too big to store. */
export type TestCase = { args?: unknown[]; argsJs?: string; expected: unknown };
export type CaseResult = { passed: boolean; output?: string; error?: string };
export type RunResult = { loadError: string | null; results: CaseResult[] };

const LOAD_MS = 2_000;
const TOTAL_MS = 20_000;
const MEMORY_BYTES = 128 * 1024 * 1024;
const OUTPUT_CHARS = 500;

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

function describe(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    const { name, message } = error as { name?: unknown; message?: unknown };
    if (message === 'interrupted') return 'Stopped: took too long (a slow algorithm or an endless loop).';
    return `${typeof name === 'string' ? name : 'Error'}: ${String(message)}`;
  }
  return String(error);
}

/**
 * Loads `code`, then calls `fnName(...args)` once per case, in order, each under its own time limit.
 * Callers that show outputs to the worker must put those cases first: a later case could
 * otherwise return data the code saved from an earlier, hidden case.
 */
export async function runCases(code: string, fnName: string, cases: TestCase[], caseMs = 3_000): Promise<RunResult> {
  // A fresh WebAssembly instance per run: QuickJS runtimes inside one instance share memory.
  const QuickJS = await newQuickJSWASMModuleFromVariant(variant);
  const runtime = QuickJS.newRuntime();
  runtime.setMemoryLimit(MEMORY_BYTES);
  runtime.setMaxStackSize(1024 * 1024);
  const vm = runtime.newContext();
  const end = Date.now() + TOTAL_MS;

  const run = (src: string, ms: number): { value?: unknown; error?: string } => {
    runtime.setInterruptHandler(shouldInterruptAfterDeadline(Math.min(Date.now() + ms, end)));
    try {
      const result = vm.evalCode(src);
      if (result.error) {
        const error = vm.dump(result.error);
        result.error.dispose();
        return { error: describe(error) };
      }
      const value = vm.dump(result.value);
      result.value.dispose();
      return { value };
    } catch (error) {
      return { error: describe(error) }; // the host side failed, e.g. the sandbox ran out of memory
    }
  };

  try {
    // AI-written code often logs a demo call at the end; give it a console that prints nowhere.
    run('globalThis.console = { log() {}, info() {}, warn() {}, error() {}, debug() {} };', LOAD_MS);
    // AI tools often add `export`; plain scripts cannot have it.
    const source = code.replace(/^(\s*)export\s+(default\s+)?/gm, '$1');
    const load = run(`${source}\n;typeof ${fnName} === 'function'`, LOAD_MS);
    if (load.error) return { loadError: load.error, results: [] };
    if (load.value !== true) return { loadError: `Your code must define a function named ${fnName}.`, results: [] };

    const results = cases.map((c): CaseResult => {
      if (Date.now() >= end) return { passed: false, error: 'Not run: the time limit for all tests was used up.' };
      const args = c.argsJs ?? JSON.stringify(c.args ?? []);
      const r = run(`JSON.stringify({ v: ${fnName}(...${args}) })`, caseMs);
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
    });
    return { loadError: null, results };
  } finally {
    try {
      vm.dispose();
      runtime.dispose();
    } catch {
      // After an out-of-memory error QuickJS aborts while freeing; the whole instance is dropped anyway.
    }
  }
}

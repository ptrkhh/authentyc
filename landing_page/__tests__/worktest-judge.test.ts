/** @jest-environment node */
// The judge runs untrusted code: it must contain it and report results the developer can act on.
import { matches, runCases, runOracle } from '../lib/worktest/judge';

const add = [
  { args: [1, 2], expected: 3 },
  { args: [5, 5], expected: 10 },
];

it('passes right answers and fails wrong ones', async () => {
  const right = await runCases('function add(a, b) { return a + b }', 'add', add);
  expect(right.results.map((r) => r.passed)).toEqual([true, true]);
  const wrong = await runCases('const add = (a, b) => a * b;', 'add', add);
  expect(wrong.results).toEqual([
    { passed: false, output: '2' },
    { passed: false, output: '25' },
  ]);
});

it('accepts code pasted with export', async () => {
  const r = await runCases('export default function add(a, b) { return a + b }', 'add', add);
  expect(r.results.every((x) => x.passed)).toBe(true);
});

it('ignores console calls left in the code', async () => {
  const r = await runCases('function add(a, b) { console.log(a, b); return a + b }\nconsole.log(add(1, 2));', 'add', add);
  expect(r.loadError).toBeNull();
  expect(r.results.every((x) => x.passed)).toBe(true);
});

it('counts a value too deep to read as a wrong answer, so a crash is never a free submission', async () => {
  const deep = 'function add() { let v = []; for (let i = 0; i < 5000; i++) v = [v]; return v }';
  const { results } = await runCases(deep, 'add', add);
  expect(results).toEqual(Array(2).fill({ passed: false, error: 'The return value is not plain data.' }));
});

it('explains code that does not load', async () => {
  expect((await runCases('function add(a, b) { return a + }', 'add', add)).loadError).toMatch(/SyntaxError/);
  expect((await runCases('function sum() {}', 'add', add)).loadError).toBe('Your code must define a function named add.');
});

it('stops an endless loop and still runs the next case', async () => {
  const code = 'let first = true; function add(a, b) { if (first) { first = false; while (true) {} } return a + b }';
  const r = await runCases(code, 'add', add, 200);
  expect(r.results[0]).toEqual({ passed: false, error: expect.stringMatching(/took too long/) });
  expect(r.results[1].passed).toBe(true);
});

it('gives the code no way out of the sandbox', async () => {
  const code = 'function probe() { return [typeof require, typeof process, typeof fetch, typeof setTimeout, typeof WebAssembly] }';
  const r = await runCases(code, 'probe', [{ args: [], expected: Array(5).fill('undefined') }]);
  expect(r.results[0].passed).toBe(true);
});

it('survives code that eats all its memory', async () => {
  const code = 'function add() { const a = []; while (true) a.push(new Array(1e6).fill(1)) }';
  const r = await runCases(code, 'add', [add[0]], 15_000); // filling the memory takes a few seconds
  expect(r.results[0]).toEqual({ passed: false, error: expect.stringMatching(/out of memory/) });
}, 20_000);

it('matches arrays exactly but ignores extra object keys', () => {
  expect(matches([{ id: 'a' }], [{ id: 'a', note: 'x' }])).toBe(true);
  expect(matches([{ id: 'a' }], [{ id: 'a' }, { id: 'b' }])).toBe(false);
  expect(matches({ ids: ['a', 'b'] }, { ids: ['b', 'a'] })).toBe(false);
  expect(matches('', undefined)).toBe(false);
});

describe('runOracle', () => {
  const oracle = "function probe(x) { return typeof x === 'number' ? { output: x + 1 } : { error: 'not a number' }; }";

  it('returns the output, or the reason the input was rejected', async () => {
    expect(await runOracle(oracle, 1)).toEqual({ output: 2 });
    expect(await runOracle(oracle, { a: 1 })).toEqual({ error: 'not a number' });
    expect(await runOracle(oracle, undefined)).toEqual({ error: 'not a number' });
  });

  it('treats a crashing oracle as our bug', async () => {
    await expect(runOracle('function probe() { throw new Error("boom") }', 1)).rejects.toThrow('Oracle failed');
  });
});

describe('code that ignores the time limit', () => {
  // indexOf and other built-in calls never check QuickJS's interrupt handler, so only ending the thread stops them.
  const hang = 'Array.prototype.indexOf.call({ length: 2 ** 53 - 1 }, 1)';

  it('is stopped, keeps the results before it, and leaves the server free', async () => {
    let ticks = 0;
    const timer = setInterval(() => ticks++, 20);
    const r = await runCases(`function add(a) { if (a === 2) ${hang}; return a; }`, 'add', [1, 2, 3].map((n) => ({ args: [n], expected: n })), 300, 1_000);
    clearInterval(timer);
    expect(ticks).toBeGreaterThan(5);
    expect(r.results.map((c) => c.passed)).toEqual([true, false, false]);
    expect(r.results[1].error).toMatch(/took too long/);
  });

  it('is stopped while loading too', async () => {
    const r = await runCases(`${hang}; function add() {}`, 'add', add, 300, 500);
    expect(r.loadError).toMatch(/took too long/);
  });
});

it('caps error text and returned data, which are stored and shown', async () => {
  const thrown = await runCases('function add() { throw new Error("x".repeat(5e6)) }', 'add', add);
  expect(thrown.results[0].error!.length).toBeLessThanOrEqual(500);
  const loading = await runCases('throw new Error("x".repeat(5e6))', 'add', add);
  expect(loading.loadError!.length).toBeLessThanOrEqual(500);
  const big = await runCases('function add() { return "x".repeat(5e6) }', 'add', add);
  expect(big.results[0]).toEqual({ passed: false, error: 'The return value is too big.' });
});

it('judges more programs than may run at once', async () => {
  const runs = await Promise.all(Array.from({ length: 20 }, () => runCases('function add(a, b) { return a + b }', 'add', add)));
  expect(runs.every((r) => r.results.length === add.length && r.results[0].passed)).toBe(true);
}, 20_000);

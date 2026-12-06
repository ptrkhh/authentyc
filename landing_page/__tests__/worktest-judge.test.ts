/** @jest-environment node */
// The judge runs untrusted code: it must contain it and report results the worker can act on.
import { matches, runCases } from '../lib/worktest/judge';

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
  const r = await runCases(code, 'add', [add[0]]);
  expect(r.results[0]).toEqual({ passed: false, error: expect.stringMatching(/out of memory/) });
});

it('matches arrays exactly but ignores extra object keys', () => {
  expect(matches([{ id: 'a' }], [{ id: 'a', note: 'x' }])).toBe(true);
  expect(matches([{ id: 'a' }], [{ id: 'a' }, { id: 'b' }])).toBe(false);
  expect(matches({ ids: ['a', 'b'] }, { ids: ['b', 'a'] })).toBe(false);
  expect(matches('', undefined)).toBe(false);
});

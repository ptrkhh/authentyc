/** @jest-environment node */
// Players steer the built-in AI with words only; the AI's code is whatever its last code block says.
import { ask, DailyLimit, extractCode, looksLikeCode, messagesFor } from '../lib/lvc/ai';

it('lets prose and pasted inputs through', () => {
  expect(looksLikeCode('Use a Map from value to index; if the complement is already in it, return both indices.')).toBe(false);
  expect(looksLikeCode('For {"items":[{"sku":"A","unitPrice":100,"qty":2}],"coupon":"save10","country":"SG"} you return 200, expected 180.')).toBe(false);
  expect(looksLikeCode('Sort by start, then by list position => keep it stable.')).toBe(false);
  expect(looksLikeCode('Sort by score;\nties go by name;\nskip zero scores;')).toBe(false);
  expect(looksLikeCode('[["Ana",5]] => ["1. Ana 5"]\n[] => []\n[["Bo",0]] => []')).toBe(false);
});

it('rejects pasted code', () => {
  expect(looksLikeCode('function twoSum(a, t) { const m = new Map(); for (let i = 0; i < a.length; i++) { if (m.has(t - a[i])) return [m.get(t - a[i]), i]; m.set(a[i], i); } }')).toBe(true);
  expect(looksLikeCode('const f=(a,k)=>a.filter(x=>x>k).length')).toBe(true);
  expect(looksLikeCode('```js\nreturn 1\n```')).toBe(true);
});

it('takes the last code block of a reply', () => {
  expect(extractCode('Here:\n```js\nfunction a() {}\n```\nor better:\n```javascript\nfunction b() {}\n```')).toBe('function b() {}');
  expect(extractCode('I need more detail first.')).toBeNull();
});

it('sends the problem, the words of earlier turns and the current code', () => {
  const problem = { title: 'Sum', statement: 'Add the numbers.', fnName: 'sum' };
  const history = [{ prompt: 'Implement it.', reply: 'Done.\n```js\nfunction sum(a) { return 0 }\n```' }];
  const messages = messagesFor(problem, 'function sum(a) { return 0 }', history, 'Handle empty arrays.');
  expect(messages[0].content).toContain('Add the numbers.');
  expect(messages[0].content).toContain('function sum');
  // Only on Indonesian pages: nothing changes for English players.
  expect(messages[0].content).toContain('without comments.\n\n# Sum');
  expect(messagesFor(problem, '', [], 'Jumlahkan.', 'id')[0].content).toContain("without comments.\nWrite the sentences in the language of the player's prompt.\n\n# Sum");
  expect(messages[2]).toEqual({ role: 'assistant', content: 'Done.\n[code]' });
  expect(messages.at(-1)?.content).toMatch(/^Current code:\n```js\nfunction sum\(a\) \{ return 0 \}\n```\n\nHandle empty arrays\.$/);
});

it('tells the spent daily allowance from a busy moment', async () => {
  const answer = (body: string) => {
    global.fetch = (async () => new Response(body, { status: 429 })) as typeof fetch;
    return ask({ title: 'Sum', statement: 'Add.', fnName: 'sum' }, '', [], 'Add them.', { LVC_AI_BASE_URL: 'https://ai.test' } as unknown as NodeJS.ProcessEnv);
  };
  await expect(answer('{"errors":[{"code":3036,"message":"you have used up your daily free allocation of 10,000 neurons"}]}')).rejects.toBeInstanceOf(DailyLimit);
  await expect(answer('{"errors":[{"code":3040,"message":"Capacity temporarily exceeded"}]}')).rejects.not.toBeInstanceOf(DailyLimit);
});

test.each([
  ['an empty answer', { message: { content: '' }, finish_reason: 'stop' }],
  ['a cut-off answer with an earlier draft', { message: { content: 'Sure.\n```js\nfunction f() {}\n```\nWait, better:\n```js\nfunction f() {' }, finish_reason: 'length' }],
  ['an answer cut off before the code ends', { message: { content: 'Sure.\n```js\nfunction f() {' }, finish_reason: 'length' }],
  ['a code block that never ends', { message: { content: 'Sure.\n```js\nfunction f() {}' }, finish_reason: 'stop' }],
  ['an unknown format', undefined],
])('%s is a failure, so the prompt is not counted', async (_, choice) => {
  global.fetch = jest.fn(async () => new Response(JSON.stringify({ choices: choice ? [choice] : [] }))) as typeof fetch;
  await expect(ask({ title: 't', statement: 's', fnName: 'f' }, '', [], 'go', {} as NodeJS.ProcessEnv)).rejects.toThrow('no usable answer');
  expect(fetch).toHaveBeenCalledTimes(1); // asking again would double the cost of a prompt that forces a cut-off
});

test('one failure is retried, and a spent allowance is not', async () => {
  const problem = { title: 't', statement: 's', fnName: 'f' };
  const good = JSON.stringify({ choices: [{ message: { content: 'Done.\n```js\nfunction f() {}\n```' }, finish_reason: 'stop' }] });
  const replies = [new Response('busy', { status: 503 }), new Response(good)];
  global.fetch = jest.fn(async () => replies.shift()!) as typeof fetch;
  await expect(ask(problem, '', [], 'go', {} as NodeJS.ProcessEnv)).resolves.toMatchObject({ code: 'function f() {}' });
  global.fetch = jest.fn(async () => new Response('daily free allocation', { status: 429 })) as typeof fetch;
  await expect(ask(problem, '', [], 'go', {} as NodeJS.ProcessEnv)).rejects.toBeInstanceOf(DailyLimit);
  expect(fetch).toHaveBeenCalledTimes(1);
});

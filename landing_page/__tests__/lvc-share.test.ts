// The shared text shows the result and the link, and never the hidden rules or the code.
import { parseInput, shareText } from '@/components/lvc/Play';
import type { View } from '@/lib/lvc/play';

const view = {
  slug: 'vacuum', title: 'The Robot Vacuum', prompts: 2, tries: Array(8), submissions: Array(2), moves: 12, hidden: 28, accepted: true,
  code: 'function vacuum() {}', lazy: { passed: 5, total: 28 }, ai: { moves: 10 },
} as unknown as View;
const url = 'https://leetvibecode.authentyc.ai/lvc/problems';

it('challenges a friend, answers one, and shares a loss', () => {
  expect(shareText(view)).toBe(
    `LeetVibeCode: The Robot Vacuum\nI found this old system's secret rules and got the AI to match them in 12 moves (8 runs, 2 prompts, 2 submissions). An AI player needed 10.\nCan you beat 12?\n${url}/vacuum?beat=12&utm_source=challenge`,
  );
  expect(shareText(view, 14)).toBe(
    `LeetVibeCode: The Robot Vacuum\nYou needed 14 moves, I needed 12 (8 runs, 2 prompts, 2 submissions).\nRematch on the newest problem?\n${url}?utm_source=reply`,
  );
  expect(shareText({ ...view, accepted: false, prompts: 10 })).toBe(
    `LeetVibeCode: The Robot Vacuum\n10 prompts, and this old system's secret rules still beat me.\nJust asking the AI to "Implement it." passes 5 of 28 tests. Can you do it?\n${url}/vacuum?utm_source=share`,
  );
});

it('reads what phones type', () => {
  expect(parseInput('x', '[[“Ana”, 5]]', [])).toEqual({ value: [['Ana', 5]] });
  expect(parseInput('x', ' Farah O’Neil ', 'Ana Lim')).toEqual({ value: "Farah O'Neil" });
  expect(parseInput('x', '"Ana"', 'Ana Lim')).toEqual({ value: 'Ana' });
  expect(parseInput('keys', '90', '130')).toEqual({ value: '90' });
  expect(parseInput('change', '90', 60)).toEqual({ value: 90 });
  expect(parseInput('x', '[["Ana", 5]', [])).toEqual({ error: 'x is missing a ]. Compare it with example 1.' });
  expect(parseInput('x', 'Ana', [])).toEqual({ error: expect.stringContaining('double quotes') });
  expect(parseInput('x', '"Ana', 'Ana Lim')).toEqual({ error: 'x is missing a ". Compare it with example 1.' });
});

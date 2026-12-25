// The shared text shows the result and the link, and never the hidden rules or the code.
import { parseInput, shareText } from '@/components/lvc/Play';
import type { View } from '@/lib/lvc/play';

const view = {
  slug: 'vacuum', title: 'The Robot Vacuum', prompts: 3, tries: [{}], hidden: 28, accepted: true, code: 'function vacuum() {}',
  lazy: { passed: 5, total: 28 }, lines: { ai: { accepted: true, prompts: 1, probes: 6, wrong: 0 } },
} as unknown as View;
const end = 'Just asking the AI to "Implement it." passes 5 of 28 tests. Can you do it?\nhttps://leetvibecode.authentyc.ai/lvc/problems/vacuum?utm_source=share';

it('shares the result as a challenge, with the link', () => {
  expect(shareText(view)).toBe(
    `LeetVibeCode: The Robot Vacuum\nI found this old system's secret rules in 1 run and got the AI to match them with 3 prompts.\n${end}`,
  );
  expect(shareText({ ...view, accepted: false, prompts: 10 })).toBe(
    `LeetVibeCode: The Robot Vacuum\n10 prompts, and this old system's secret rules still beat me.\n${end}`,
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

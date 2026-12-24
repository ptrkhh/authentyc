// The shared text shows the result and the link, and never the hidden rules or the code.
import { shareText } from '@/components/lvc/Play';
import type { View } from '@/lib/lvc/play';

it('shares the result next to the AI agent, with the link', () => {
  const view = {
    slug: 'vacuum',
    title: 'The Robot Vacuum',
    prompts: 3,
    submissions: [{ passed: 9, total: 28, prompt: 2 }, { passed: 28, total: 28, prompt: 3 }],
    accepted: true,
    code: 'function vacuum() {}',
    lines: { lazy: { passed: 5, total: 28 }, ai: { accepted: true, prompts: 1, probes: 6, wrong: 0 } },
  } as unknown as View;
  expect(shareText(view)).toBe(
    'LeetVibeCode: The Robot Vacuum\nAccepted with 3 prompts and 1 wrong submission.\nAn AI agent needed 1 prompt and 0 wrong submissions.\nhttps://leetvibecode.authentyc.ai/lvc/problems/vacuum',
  );
});

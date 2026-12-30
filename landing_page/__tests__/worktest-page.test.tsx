// The brief for AI agents must call the API on the host the developer is on, and show Vercel's bypass secret on previews only.
// jest.mock takes relative paths: the SWC transform rewrites @/ only in imports.

import '@testing-library/jest-dom';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

let host = '';
let done = false;
let secondsLeft = 2700;
jest.mock('next/headers', () => ({
  headers: async () => ({ get: (name: string) => ({ host, 'x-forwarded-proto': 'https' })[name] ?? null }),
}));
jest.mock('../lib/worktest/session', () => ({
  loadTest: async () => ({}),
  viewOf: async () => ({
    started: true,
    brief: 'Write priceOrder.',
    fnName: 'priceOrder',
    status: { runsLeft: 12, submissionsLeft: 3, secondsLeft, finished: done },
    runs: [],
    submissions: [],
    result: done ? { score: 86, pasteBaseline: 30, agentBaseline: 72 } : null,
    site: 'lvc',
    nickname: null,
    openToWork: false,
  }),
}));

import WorkTestPage from '@/app/test/[token]/page';

async function apiSection(on: string, env: string) {
  host = on;
  process.env.VERCEL_ENV = env;
  process.env.VERCEL_AUTOMATION_BYPASS_SECRET = 'bypass-secret';
  render(await WorkTestPage({ params: Promise.resolve({ token: 'tok' }) }));
  return screen.getByText(/api\/test\/run/).textContent;
}

afterEach(() => {
  delete process.env.VERCEL_ENV;
  delete process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
});

it('sends agents to the host the developer is on, without the bypass secret in production', async () => {
  const text = await apiSection('leetvibecode.authentyc.ai', 'production');
  expect(text).toContain("curl -s https://leetvibecode.authentyc.ai/api/test/run -H 'content-type: application/json'");
  expect(text).toContain("curl -s 'https://leetvibecode.authentyc.ai/api/test/status?token=tok'");
  expect(text).not.toContain('bypass-secret');
});

it("adds Vercel's bypass header on a protected preview", async () => {
  const text = await apiSection('www.authentyc.ai', 'preview');
  expect(text).toContain("curl -s -H 'x-vercel-protection-bypass: bypass-secret' https://www.authentyc.ai/api/test/run");
  expect(text).toContain("| curl -s -H 'x-vercel-protection-bypass: bypass-secret' https://www.authentyc.ai/api/test/submit");
});

it('offers a finished player the leaderboard, and no open to work while hiring is off', async () => {
  done = true;
  render(await WorkTestPage({ params: Promise.resolve({ token: 'tok' }) }));
  done = false;
  expect(screen.getByText('Your score: 86 out of 100')).toBeInTheDocument();
  expect(screen.getByLabelText(/nickname/i)).toBeInTheDocument();
  expect(screen.queryByText(/open to work/i)).toBeNull();
});

it('keeps unsent code through a reload, and still offers to submit it when the time is up', async () => {
  const page = async () => render(await WorkTestPage({ params: Promise.resolve({ token: 'tok' }) }));
  await page();
  fireEvent.change(screen.getByLabelText(/Plain JavaScript/), { target: { value: 'function priceOrder() {}' } });
  cleanup();
  await page();
  expect(screen.getByLabelText(/Plain JavaScript/)).toHaveValue('function priceOrder() {}');
  cleanup();
  secondsLeft = 0;
  await page();
  secondsLeft = 2700;
  expect(screen.getByRole('button', { name: 'Submit the code in your box' })).toBeEnabled();
  expect(screen.queryByText(/your score will be 0/)).toBeNull();
});

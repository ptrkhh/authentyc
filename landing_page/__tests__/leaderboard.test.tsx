// The public leaderboard: ties share a rank, and the AI-alone line sits above everyone who does not beat it.
// jest.mock takes relative paths: the SWC transform rewrites @/ only in imports.

import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';

let rows: unknown[] = [];
jest.mock('../lib/supabase/server', () => {
  const query = (data: () => unknown) => {
    const q: Record<string, unknown> = { then: (resolve: (r: unknown) => void) => resolve({ data: data(), error: null }) };
    for (const method of ['select', 'not', 'order', 'limit', 'eq']) q[method] = () => q;
    return q;
  };
  const baselines = [{ agent_baseline: 72 }, { agent_baseline: 86 }, { agent_baseline: null }];
  return { supabaseServer: { from: (table: string) => query(() => (table === 'test_variants' ? baselines : rows)) } };
});

import { Leaderboard } from '@/components/lvc/Leaderboard';

const row = (nickname: string, score: number) => ({ score, finished_at: '2026-12-20T10:00:00Z', developers: { nickname } });

it('ranks ties together and puts AI alone above everyone who does not beat it', async () => {
  rows = [row('ana', 100), row('budi', 90), row('cici', 90), row('dodo', 86), row('eka', 50)];
  render(await Leaderboard({}));
  expect(screen.getAllByRole('row').slice(1).map((r) => r.textContent)).toEqual([
    '1ana10020 Dec 2026',
    '2budi9020 Dec 2026',
    '2cici9020 Dec 2026',
    '–AI alone: Claude Sonnet 5.5 as a coding agent, same runs and time (December 2026)86',
    '4dodo8620 Dec 2026',
    '5eka5020 Dec 2026',
  ]);
});

it('shows AI alone and invites the first player when no one is on it', async () => {
  rows = [];
  render(await Leaderboard({}));
  expect(screen.getAllByRole('row')).toHaveLength(2);
  expect(screen.getByText(/be the first/)).toBeInTheDocument();
});

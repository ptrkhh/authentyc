/** @jest-environment node */
// The daily check (.github/workflows/health.yml) fails on any answer but 2xx, and GitHub then emails the owner.
import { NextRequest } from 'next/server';

let problems: { slug: string; publish_on: string }[];
let broken: string;
jest.mock('../lib/supabase/server', () => ({
  supabaseServer: {
    from: (table: string) => {
      const q: Record<string, unknown> = {
        then: (resolve: (v: unknown) => void) => resolve(table === broken ? { data: null, error: { message: 'gone' } } : { data: problems, count: 0, error: null }),
      };
      for (const step of ['select', 'limit', 'eq', 'gte', 'lte', 'order']) q[step] = () => q;
      return q;
    },
  },
}));
import { GET } from '@/app/api/health/route';

const check = async (day: string) => {
  jest.useFakeTimers({ now: new Date(`${day}T02:17:00Z`) });
  const response = await GET(new NextRequest('https://www.authentyc.ai/api/health'));
  return [response.status, (await response.json()).game];
};
beforeEach(() => {
  problems = [{ slug: 'bus', publish_on: '2027-01-05' }, { slug: 'old', publish_on: '2026-12-24' }];
  broken = '';
});
afterEach(() => jest.useRealTimers());

it('passes while the game can be played', async () => {
  expect(await check('2027-01-05')).toEqual([200, undefined]);
  problems.shift();
  expect(await check('2027-01-03')).toEqual([200, undefined]); // the daily series has not started
});

it('fails without an open problem, and on a day without a new one', async () => {
  expect(await check('2027-01-06')).toEqual([503, 'No new problem today.']);
  problems = [];
  expect(await check('2027-01-03')).toEqual([503, 'No open problem.']);
});

it.each(['lvc_problems', 'lvc_attempts', 'developers'])('fails when %s cannot be read', async (table) => {
  broken = table;
  expect((await check('2027-01-05'))[0]).toBe(503);
});

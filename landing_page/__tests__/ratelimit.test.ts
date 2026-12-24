/** @jest-environment node */
// jest.mock takes relative paths: the SWC transform rewrites @/ only in imports.
// The database counts in one statement (use_rate_limit in schema.sql), so parallel requests cannot share a count.
const rpc = jest.fn();
jest.mock('../lib/supabase/server', () => ({ supabaseServer: { rpc: (...args: unknown[]) => rpc(...args) } }));

import { checkRateLimit } from '@/lib/utils/ratelimit';

const check = () => checkRateLimit('192.0.2.1', '/api/x', 5, 60_000);

it.each([
  [1, true],
  [5, true],
  [6, false],
])('request %i of 5 allowed: %s', async (count, allowed) => {
  rpc.mockResolvedValueOnce({ data: count, error: null });
  expect((await check()).allowed).toBe(allowed);
  expect(rpc).toHaveBeenLastCalledWith('use_rate_limit', { p_identifier: '192.0.2.1', p_endpoint: '/api/x', p_seconds: 60 });
});

it('refuses by throwing when the count is unavailable', async () => {
  rpc.mockResolvedValueOnce({ data: null, error: new Error('down') });
  await expect(check()).rejects.toThrow('down');
});

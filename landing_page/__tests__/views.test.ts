/** @jest-environment node */
const rpc = jest.fn();
jest.mock('../lib/supabase/server', () => ({
  supabaseServer: {
    rpc: (...call: unknown[]) => rpc(...call),
    from: () => ({ select: () => ({ eq: (_: string, slug: string) => ({ maybeSingle: async () => ({ data: slug === 'bus' ? { slug } : null, error: null }) }) }) }),
  },
}));
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/view/route';
import { viewSource } from '@/lib/views';

const phone = 'Mozilla/5.0 (Linux; Android 14) Chrome/140 Mobile';
const from = (headers: Record<string, string>) => new Headers({ host: 'leetvibecode.authentyc.ai', 'user-agent': phone, ...headers });

test('names the source of a visit from tags, then the linking site', () => {
  expect(viewSource(from({}), { utm_source: 'Facebook', utm_content: 'vibecodingai' })).toBe('facebook/vibecodingai');
  expect(viewSource(from({ referer: 'https://www.google.com/' }), {})).toBe('www.google.com');
  expect(viewSource(from({ referer: 'https://leetvibecode.authentyc.ai/lvc/problems' }), {})).toBe('internal');
  // The language switch keeps the tags: the visitor already counted.
  expect(viewSource(from({ referer: 'https://leetvibecode.authentyc.ai/lvc?utm_source=facebook' }), { utm_source: 'facebook' })).toBe('internal');
  expect(viewSource(from({ referer: 'https://m.facebook.com/' }), { utm_source: 'facebook' })).toBe('facebook');
  expect(viewSource(from({ referer: 'not an address' }), {})).toBe('direct');
  expect(viewSource(from({}), {})).toBe('direct');
});

test('strips odd tags and ignores bots', () => {
  expect(viewSource(from({}), { utm_source: '<b>x</b>'.padEnd(200, 'y') })).toMatch(/^[a-z0-9._-]{1,40}$/);
  expect(viewSource(from({}), { utm_source: ['a', 'b'] })).toBe('direct');
  expect(viewSource(from({ 'user-agent': 'facebookexternalhit/1.1' }), { utm_source: 'facebook' })).toBeNull();
  expect(viewSource(from({ 'user-agent': `${phone} selftest-bot` }), {})).toBeNull();
});

describe('POST /api/view', () => {
  let views: number; // this minute, this one included
  const counted = () => rpc.mock.calls.filter(([name]) => name === 'count_view').map(([, args]) => args);
  const post = async (body: unknown, headers = {}) =>
    (await POST(new NextRequest('https://leetvibecode.authentyc.ai/api/view', { method: 'POST', headers: from({ 'x-real-ip': '203.0.113.7', ...headers }), body: typeof body === 'string' ? body : JSON.stringify(body) }))).status;
  beforeEach(() => {
    views = 1;
    rpc.mockReset().mockImplementation(async (name: string) => ({ data: name === 'use_rate_limit' ? views : null, error: null }));
  });

  test('counts a real page and an open problem, and stores no IP address', async () => {
    expect(await post({ path: '/lvc', source: 'facebook/p01' })).toBe(204);
    expect(await post({ path: '/lvc/problems/bus', source: 'direct' })).toBe(204);
    expect(await post({ path: '/lvc/id/problems/bus', source: 'direct' })).toBe(204); // in Bahasa, counted on its own
    expect(counted()).toEqual([{ p_path: '/lvc', p_source: 'facebook/p01' }, { p_path: '/lvc/problems/bus', p_source: 'direct' }, { p_path: '/lvc/id/problems/bus', p_source: 'direct' }]);
    expect(JSON.stringify(rpc.mock.calls)).not.toContain('203.0.113.7');
  });

  test.each([
    ['a page that does not exist', { path: '/made-up', source: 'direct' }, 404],
    ['a problem in Bahasa that is not open', { path: '/lvc/id/problems/secret', source: 'direct' }, 404],
    ['a problem that is not open', { path: '/lvc/problems/secret', source: 'direct' }, 404],
    ['a source that no link gives', { path: '/lvc', source: 'Buy <b>now</b>' }, 400],
    ['a long source', { path: '/lvc', source: 'x'.repeat(41) }, 400],
    ['anything but JSON', 'hello', 400],
  ])('refuses %s', async (_, body, status) => {
    expect(await post(body)).toBe(status);
    expect(counted()).toEqual([]);
  });

  test('never counts selftest-bot, or more than 300 visits a minute', async () => {
    expect(await post({ path: '/lvc', source: 'direct' }, { 'user-agent': `${phone} selftest-bot` })).toBe(400);
    views = 301;
    expect(await post({ path: '/lvc', source: 'direct' })).toBe(429);
    expect(counted()).toEqual([]);
  });
});

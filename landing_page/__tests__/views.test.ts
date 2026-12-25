/** @jest-environment node */
jest.mock('../lib/supabase/server', () => ({ supabaseServer: {} }));
import { viewSource } from '@/lib/views';

const phone = 'Mozilla/5.0 (Linux; Android 14) Chrome/140 Mobile';
const from = (headers: Record<string, string>) => new Headers({ host: 'leetvibecode.authentyc.ai', 'user-agent': phone, ...headers });

test('names the source of a visit from tags, then the linking site', () => {
  expect(viewSource(from({}), { utm_source: 'Facebook', utm_content: 'vibecodingai' })).toBe('facebook/vibecodingai');
  expect(viewSource(from({ referer: 'https://www.google.com/' }), {})).toBe('www.google.com');
  expect(viewSource(from({ referer: 'https://leetvibecode.authentyc.ai/lvc/problems' }), {})).toBe('internal');
  expect(viewSource(from({}), {})).toBe('direct');
});

test('strips odd tags and ignores bots', () => {
  expect(viewSource(from({}), { utm_source: '<b>x</b>'.padEnd(200, 'y') })).toMatch(/^[a-z0-9._-]{1,40}$/);
  expect(viewSource(from({}), { utm_source: ['a', 'b'] })).toBe('direct');
  expect(viewSource(from({ 'user-agent': 'facebookexternalhit/1.1' }), { utm_source: 'facebook' })).toBeNull();
});

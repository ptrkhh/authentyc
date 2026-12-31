/** @jest-environment node */
// jest.mock takes relative paths: the SWC transform rewrites @/ only in imports.
// While HIRING_OPEN is false, nothing may collect employers, job seekers or their profiles,
// whatever an old tab or a script sends. LeetVibeCode sign-up keeps working.

import { NextRequest } from 'next/server';

const writes: string[] = [];
jest.mock('../lib/utils/ratelimit', () => ({ getClientIP: () => '203.0.113.1', checkRateLimit: async () => ({ allowed: true }) }));
jest.mock('../lib/email/resend', () => ({ sendEmail: jest.fn(async () => ({ success: true, emailId: 're_1' })) }));
jest.mock('../lib/supabase/server', () => ({
  supabaseServer: {
    from: (table: string) => {
      const q: Record<string, unknown> = {
        insert: () => (writes.push(table), q),
        update: () => (writes.push(table), q),
        select: () => q,
        eq: () => q,
        neq: () => q,
        gte: async () => ({ count: 0 }),
        lte: () => q,
        order: () => q,
        single: async () => ({ data: { id: '6f1c1d1e-0000-4000-8000-000000000001' }, error: null }),
        then: (resolve: (v: unknown) => void) => resolve({ data: [{ slug: 'hotel-elevator', publish_on: '2026-12-24' }], error: null }),
      };
      return q;
    },
    storage: { from: () => ({ upload: async () => (writes.push('storage'), { error: null }) }) },
  },
}));

import { POST as signup } from '@/app/api/signup/route';
import { POST as profile } from '@/app/api/test/profile/route';
import sitemap from '@/app/sitemap';
import { LVC_URL } from '@/lib/constants';
import { sendEmail } from '@/lib/email/resend';
import { middleware } from '@/middleware';

const post = (body: object) =>
  signup(
    new NextRequest('https://www.authentyc.ai/api/signup', {
      method: 'POST',
      body: JSON.stringify({ email: 'a@example.com', country: 'ID', lang: 'en', consent: true, ...body }),
    })
  );

beforeEach(() => {
  writes.length = 0;
  process.env.RESEND_API_KEY = 'test';
  process.env.WORKTEST_SECRET = 'test-secret';
  (sendEmail as jest.Mock).mockClear();
});

it.each([
  ['an employer', { side: 'employer' }],
  ['a developer on the hiring site', { side: 'developer', site: 'authentyc' }],
  ['a developer from an old page that sends no site', { side: 'developer' }],
])('refuses %s without storing or emailing', async (_, body) => {
  expect((await post(body)).status).toBe(403);
  expect(writes).toEqual([]);
  expect(sendEmail).not.toHaveBeenCalled();
});

it('still signs LeetVibeCode players up, with an email that promises no hiring', async () => {
  expect((await post({ side: 'developer', site: 'lvc' })).status).toBe(200);
  expect(writes).toContain('developers');
  expect((sendEmail as jest.Mock).mock.calls[0][0].html).not.toMatch(/open to work|employer|hiring/i);
});

it('refuses an open-to-work profile before storing anything', async () => {
  const response = await profile(
    new NextRequest('https://www.authentyc.ai/api/test/profile', { method: 'POST', body: new FormData() })
  );
  expect(response.status).toBe(403);
  expect(writes).toEqual([]);
});

it('lists the open problems in the sitemap, and no hiring pages', async () => {
  const pages = await sitemap();
  expect(pages.map((page) => new URL(page.url).pathname)).toEqual(['/', '/', '/lvc/id', '/lvc/problems', '/lvc/id/problems', '/ai-coding-interviews', '/practice-coding-with-ai', '/vague-prompt-study', '/lvc/problems/hotel-elevator', '/lvc/id/problems/hotel-elevator', '/privacy', '/terms']);
  // Both languages of a page name each other.
  const languages = { en: `${LVC_URL}/lvc/problems/hotel-elevator`, id: `${LVC_URL}/lvc/id/problems/hotel-elevator` };
  expect(pages.filter((page) => page.url.endsWith('/hotel-elevator')).map((page) => page.alternates?.languages)).toEqual([expect.objectContaining(languages), expect.objectContaining(languages)]);
});

// In the middleware, because a redirect from the page itself still sends the page's title and description.
it.each(['/developers', '/id', '/developers/opengraph-image'])('redirects %s to LeetVibeCode without a body', async (path) => {
  const response = middleware(new NextRequest(`https://www.authentyc.ai${path}`));
  expect(response.status).toBe(307);
  expect(response.headers.get('location')).toBe(new URL(LVC_URL).href);
  expect(await response.text()).toBe('');
});

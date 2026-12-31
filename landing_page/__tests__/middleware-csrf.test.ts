/** @jest-environment node */
// VERCEL_ENV gates the CSRF block (production only); set it per-test.

import { NextRequest } from 'next/server';
import { middleware } from '@/middleware';

const ORIGINAL_VERCEL_ENV = process.env.VERCEL_ENV;

beforeEach(() => {
  process.env.VERCEL_ENV = 'production';
});

afterEach(() => {
  process.env.VERCEL_ENV = ORIGINAL_VERCEL_ENV;
});

function postFrom(host: string, headers: Record<string, string>, path = '/api/signup') {
  return middleware(
    new NextRequest(`https://${host}${path}`, {
      method: 'POST',
      headers: { host, 'content-type': 'application/json', ...headers },
    })
  );
}

it("serves LeetVibeCode's home at / on its host, and nothing else changes", () => {
  const get = (url: string) => middleware(new NextRequest(url, { headers: { host: new URL(url).host } }));
  expect(get('https://leetvibecode.authentyc.ai/').headers.get('x-middleware-rewrite')).toBe('https://leetvibecode.authentyc.ai/lvc');
  expect(get('https://leetvibecode.authentyc.ai/?utm_source=x').headers.get('x-middleware-rewrite')).toBe('https://leetvibecode.authentyc.ai/lvc?utm_source=x');
  expect(get('https://leetvibecode.authentyc.ai/privacy').headers.get('x-middleware-rewrite')).toBeNull();
  expect(get('https://www.authentyc.ai/').headers.get('x-middleware-rewrite')).toBeNull();
});

it('serves /lvc/id with the pages of /lvc, told that they are in Bahasa Indonesia', () => {
  const get = (path: string) => middleware(new NextRequest(`https://leetvibecode.authentyc.ai${path}`)).headers;
  for (const [path, page] of [['/lvc/id?utm_source=x', '/lvc?utm_source=x'], ['/lvc/id/problems', '/lvc/problems'], ['/lvc/id/problems/id-card', '/lvc/problems/id-card']]) {
    expect(get(path).get('x-middleware-rewrite')).toBe(`https://leetvibecode.authentyc.ai${page}`);
    expect(get(path).get('x-middleware-request-x-lang')).toBe('id');
  }
  // English pages, addresses that only look like it, and the pictures, which have their own files.
  for (const path of ['/lvc', '/lvc/problems/id', '/lvc/idea', '/lvc/id/opengraph-image', '/lvc/id/problems/bus/opengraph-image']) {
    expect(get(path).get('x-middleware-rewrite')).toBeNull();
    expect(get(path).get('x-middleware-request-x-lang')).toBeNull();
  }
});

describe('middleware CSRF — same-origin invariant (production)', () => {
  it('allows a same-origin POST on the apex domain', () => {
    const res = postFrom('authentyc.ai', { origin: 'https://authentyc.ai' });
    expect(res.status).not.toBe(403);
  });

  it('allows a same-origin POST on the www domain', () => {
    const res = postFrom('www.authentyc.ai', { origin: 'https://www.authentyc.ai' });
    expect(res.status).not.toBe(403);
  });

  it('treats www and apex as the same origin', () => {
    const res = postFrom('authentyc.ai', { origin: 'https://www.authentyc.ai' });
    expect(res.status).not.toBe(403);
  });

  // Regression: the production bug. A POST served on the deployment's own
  // vercel.app host, with a matching Origin, must pass regardless of how
  // NEXT_PUBLIC_SITE_URL is configured.
  it('allows a same-origin POST on the deployment vercel.app host', () => {
    const host = 'authentyc-landing-page-548aotesp-patricks-projects-e1981fad.vercel.app';
    const res = postFrom(host, { origin: `https://${host}` });
    expect(res.status).not.toBe(403);
  });

  it('falls back to Referer when Origin is absent', () => {
    const res = postFrom('authentyc.ai', { referer: 'https://authentyc.ai/' });
    expect(res.status).not.toBe(403);
  });

  it('rejects a cross-site POST (forged Origin)', () => {
    const res = postFrom('authentyc.ai', { origin: 'https://evil.com' });
    expect(res.status).toBe(403);
  });

  it('rejects a POST with neither Origin nor Referer', () => {
    const res = postFrom('authentyc.ai', {});
    expect(res.status).toBe(403);
  });

  // The work-test API is called by candidates' scripts (curl, AI agents) and is authorised by the
  // test token in the request, not by cookies.
  it('lets the work-test API through without Origin or Referer', () => {
    const res = postFrom('authentyc.ai', {}, '/api/test/run');
    expect(res.status).not.toBe(403);
  });

  it('still protects a path that merely starts like the test API', () => {
    const res = postFrom('authentyc.ai', {}, '/api/tests');
    expect(res.status).toBe(403);
  });
});

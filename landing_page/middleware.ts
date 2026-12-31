/**
 * Next.js Middleware
 *
 * Adds security headers, CORS, and CSP to all responses.
 */

import { NextRequest, NextResponse } from 'next/server';
import { HIRING_OPEN, LVC_URL } from '@/lib/constants';

const ALLOWED_ORIGIN = process.env.NEXT_PUBLIC_SITE_URL || 'https://authentyc.ai';
const LVC_HOST = new URL(LVC_URL).host;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // Here and not in the pages: a page's own redirect still sends its title, description and share image.
  if (!HIRING_OPEN && /^\/(developers|id)(\/|$)/.test(pathname)) return NextResponse.redirect(LVC_URL);
  const headers = new Headers(request.headers);
  const rewrite = (path: string) => NextResponse.rewrite(new URL(path + request.nextUrl.search, request.url), { request: { headers } }); // with the link's tags, for lib/views.ts
  // /lvc/id/... is /lvc/... in Bahasa Indonesia: the same pages, which read the language with pageLang(). Only the pictures have their own files.
  const inIndonesian = /^\/lvc\/id(?=\/|$)(?!.*\/opengraph-image)/.test(pathname);
  if (inIndonesian) headers.set('x-lang', 'id');
  // LeetVibeCode is this app on its own host, with its own home page; every other page is shared.
  const response = inIndonesian
    ? rewrite(pathname.replace('/id', ''))
    : pathname === '/' && request.headers.get('host') === LVC_HOST
      ? rewrite('/lvc')
      : NextResponse.next();

  // --- Security Headers ---
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  // The work test records a voice message.
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(self), geolocation=()');
  response.headers.set(
    'Strict-Transport-Security',
    'max-age=63072000; includeSubDomains; preload'
  );

  // --- Content Security Policy ---
  const isDev = process.env.NODE_ENV === 'development';
  const csp = [
    "default-src 'self'",
    // unsafe-inline needed for Next.js bootstrap scripts; unsafe-eval only needed in dev (HMR)
    isDev
      ? "script-src 'self' 'unsafe-inline' 'unsafe-eval'"
      : "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https://epdjtermjtfijzmhxzoo.supabase.co",
    "font-src 'self'",
    "media-src 'self' blob:",
    `connect-src 'self' https://epdjtermjtfijzmhxzoo.supabase.co https://api.resend.com`,
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ');

  response.headers.set('Content-Security-Policy', csp);

  // --- CORS for API routes ---
  if (pathname.startsWith('/api/')) {
    const origin = request.headers.get('origin');

    if (origin === ALLOWED_ORIGIN || process.env.NODE_ENV === 'development') {
      response.headers.set('Access-Control-Allow-Origin', origin || '*');
    }

    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type');
    response.headers.set('Access-Control-Max-Age', '86400');

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new NextResponse(null, { status: 204, headers: response.headers });
    }

    // --- CSRF protection for state-changing requests ---
    // The work-test API is exempt: the secret test token in the request is its only credential (no
    // cookies), so a forged cross-site request has nothing to ride on, and candidates' scripts and
    // AI agents call it with curl, which sends no Origin.
    const isTestApi = pathname.startsWith('/api/test/');
    if (!isTestApi && (request.method === 'POST' || request.method === 'PUT' || request.method === 'DELETE')) {
      const origin = request.headers.get('origin');
      const referer = request.headers.get('referer');

      // Same-origin check: the Origin (or Referer) host must match the host
      // the request was actually served on. This is the real CSRF invariant
      // and holds across every domain the app runs on (apex, www, vercel.app
      // aliases) without depending on NEXT_PUBLIC_SITE_URL, whose misconfig
      // would otherwise silently 403 every state-changing request.
      const isVercelProduction = process.env.VERCEL_ENV === 'production';
      const isNonVercel = !process.env.VERCEL_ENV && process.env.NODE_ENV === 'production';
      if (isVercelProduction || isNonVercel) {
        const normalizeHost = (host: string) => host.replace(/^www\./, '').toLowerCase();
        const requestHost = request.headers.get('host');
        const matchesRequestHost = (value: string | null): boolean => {
          if (!value || !requestHost) return false;
          try {
            return normalizeHost(new URL(value).hostname) === normalizeHost(requestHost.split(':')[0]);
          } catch {
            return false;
          }
        };

        if (!matchesRequestHost(origin) && !matchesRequestHost(referer)) {
          return NextResponse.json(
            { error: 'Forbidden' },
            { status: 403 }
          );
        }
      }
    }
  }

  return response;
}

export const config = {
  matcher: [
    // Match all paths except static files and Next.js internals
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
};

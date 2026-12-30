/** @jest-environment node */
// jest.mock takes relative paths: the SWC transform rewrites @/ only in imports.
// Sign-up must not reveal whether an address is registered, and every email it sends
// must be recorded so the daily cap holds for repeat submissions too.

import { NextRequest } from 'next/server';

const inserts: { table: string; row: Record<string, unknown> }[] = [];
let insertError: { code: string } | null = null;
let emailsToday = 0;
const excluded: unknown[][] = [];
const NEW_ID = '6f1c1d1e-0000-4000-8000-000000000002';
const EXISTING_ID = '6f1c1d1e-0000-4000-8000-000000000001';

// These tests cover hiring, which HIRING_OPEN switches off for now; hiring-closed.test.ts covers the off state.
jest.mock('../lib/constants', () => ({ ...jest.requireActual('../lib/constants'), HIRING_OPEN: true }));
jest.mock('../lib/utils/ratelimit', () => ({
  getClientIP: () => '203.0.113.1',
  checkRateLimit: async () => ({ allowed: true }),
}));
jest.mock('../lib/email/resend', () => ({
  sendEmail: jest.fn(async () => ({ success: true, emailId: 're_1' })),
}));
jest.mock('../lib/supabase/server', () => {
  const query = (table: string) => {
    let inserted = false;
    // Only sign-up inserts fail; email_jobs always works.
    const failure = () => (inserted && table !== 'email_jobs' ? insertError : null);
    const q: Record<string, unknown> = {
      insert: (row: Record<string, unknown>) => {
        inserts.push({ table, row });
        inserted = true;
        return q;
      },
      select: () => q,
      update: () => q,
      eq: () => q,
      neq: (...filter: unknown[]) => (excluded.push(filter), q),
      gte: async () => ({ count: emailsToday }),
      single: async () =>
        failure() ? { data: null, error: failure() } : { data: { id: inserted ? NEW_ID : EXISTING_ID }, error: null },
      then: (resolve: (v: unknown) => void) => resolve({ error: failure() }),
    };
    return q;
  };
  return { supabaseServer: { from: query } };
});

import { POST } from '@/app/api/signup/route';
import { sendEmail } from '@/lib/email/resend';
import { CONSENT_VERSION } from '@/lib/constants';
import { mailbox } from '@/lib/utils/validation';

function post(body: unknown) {
  return POST(
    new NextRequest('https://www.authentyc.ai/api/signup?utm_source=test', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    })
  );
}

const developer = (email: string, lang = 'en') => post({ side: 'developer', email, country: 'ID', lang, consent: true });
const employer = (email: string) => post({ side: 'employer', email, country: 'US', lang: 'en', consent: true });
const sentHtml = () => (sendEmail as jest.Mock).mock.calls[0][0].html as string;

beforeEach(() => {
  inserts.length = 0;
  insertError = null;
  emailsToday = 0;
  process.env.RESEND_API_KEY = 'test';
  process.env.WORKTEST_SECRET = 'test-secret';
  (sendEmail as jest.Mock).mockClear();
});

it('answers a duplicate exactly like a new sign-up', async () => {
  const fresh = await (await developer('new@example.com')).json();
  insertError = { code: '23505' };
  const dup = await (await developer('new@example.com')).json();
  expect(dup).toEqual(fresh);
  insertError = null;
  expect(await (await employer('boss@example.com')).json()).toEqual(fresh);
  insertError = { code: '23505' };
  expect(await (await employer('boss@example.com')).json()).toEqual(fresh);
});

it('records the reminder so the daily cap applies to it', async () => {
  insertError = { code: '23505' };
  await developer('dup@example.com');
  expect(inserts).toContainEqual({
    table: 'email_jobs',
    row: expect.objectContaining({ email_type: 'reminder', recipient_email: 'dup@example.com' }),
  });
  expect(sendEmail).toHaveBeenCalledTimes(1);
});

it('sends a second email in a day, so one address can sign up on both sides, but not a third', async () => {
  emailsToday = 1;
  await developer('both@example.com');
  expect(sendEmail).toHaveBeenCalledTimes(1);
  emailsToday = 2;
  await developer('both@example.com');
  expect(sendEmail).toHaveBeenCalledTimes(1);
});

it('says so when the email could not be sent, and failed emails do not count towards the cap', async () => {
  (sendEmail as jest.Mock).mockResolvedValueOnce({ success: false, error: 'daily quota exceeded' });
  const response = await developer('d@example.com');
  expect(response.status).toBe(503);
  expect(await response.json()).not.toHaveProperty('success');
  expect(excluded).toContainEqual(['status', 'failed']);
});

it.each([
  ['p.layer+1@gmail.com', 'player@gmail.com'],
  ['player@googlemail.com', 'player@gmail.com'],
  ['a.b+x@outlook.com', 'a.b@outlook.com'],
  ['a+b@example.org', 'a+b@example.org'], // here it can be another person
  ['+x@gmail.com', '+x@gmail.com'],
])('reads %s as the mailbox %s', (typed, stored) => {
  expect(mailbox(typed)).toBe(stored);
});

it('stores emails lowercased so case variants are the same person', async () => {
  await developer('  MiXeD@Example.com ');
  expect(inserts[0]).toEqual({ table: 'developers', row: expect.objectContaining({ email: 'mixed@example.com' }) });
});

it('stores the country, page language, policy version and UTM tags, but not the consent flag', async () => {
  await developer('d@example.com', 'id');
  const row = inserts[0].row;
  expect(row).toMatchObject({ country: 'ID', lang: 'id', consent_version: CONSENT_VERSION, utm_source: 'test' });
  expect(row).not.toHaveProperty('consent');
  expect(row).not.toHaveProperty('side');
});

it('stores an employer in employers, without a language', async () => {
  await employer('boss@example.com');
  expect(inserts[0].table).toBe('employers');
  expect(inserts[0].row).toMatchObject({ email: 'boss@example.com', country: 'US' });
  expect(inserts[0].row).not.toHaveProperty('lang');
});

const valid = { side: 'developer', email: 'a@example.com', country: 'ID', lang: 'en', consent: true };
it.each([
  ['no consent', { ...valid, consent: false }],
  ['an unknown side', { ...valid, side: 'agency' }],
  ['no country', { ...valid, country: undefined }],
  ['an EU country', { ...valid, country: 'DE' }],
  ['the UK', { ...valid, side: 'employer', country: 'GB' }],
  ['a sanctioned country', { ...valid, country: 'KP' }],
  ['an unknown language', { ...valid, lang: 'fr' }],
  ['a body that is not JSON', '{"side":'],
])('rejects %s without storing or emailing', async (_, body) => {
  const response = await post(body);
  expect(response.status).toBe(400);
  expect(inserts).toHaveLength(0);
  expect(sendEmail).not.toHaveBeenCalled();
});

it("puts a new developer's test link in the welcome email, in the page's language", async () => {
  await developer('d@example.com', 'id');
  expect(sentHtml()).toContain(`https://www.authentyc.ai/test/${NEW_ID}.`);
  expect(sentHtml()).toContain('Buka tes kerja');
  (sendEmail as jest.Mock).mockClear();
  await developer('e@example.com', 'en');
  expect(sentHtml()).toContain('Open your work test');
});

it('signs a LeetVibeCode player up on LeetVibeCode, with its email and link', async () => {
  await post({ side: 'developer', site: 'lvc', email: 'ana@example.com', country: 'US', lang: 'en', consent: true });
  expect(inserts[0]).toEqual({ table: 'developers', row: expect.objectContaining({ site: 'lvc' }) });
  const email = (sendEmail as jest.Mock).mock.calls[0][0];
  expect(email.subject).toBe('Your LeetVibeCode challenge');
  expect(email.from).toBe('LeetVibeCode <hello@authentyc.ai>');
  expect(email.html).toContain(`https://leetvibecode.authentyc.ai/test/${NEW_ID}.`);
});

it('sends a registered developer their test link again', async () => {
  insertError = { code: '23505' };
  await developer('d@example.com');
  expect(sentHtml()).toContain(`/test/${EXISTING_ID}.`);
});

it('sends no test link to employers', async () => {
  await employer('boss@example.com');
  expect(sentHtml()).not.toContain('/test/');
  insertError = { code: '23505' };
  (sendEmail as jest.Mock).mockClear();
  await employer('boss@example.com');
  expect(sentHtml()).not.toContain('/test/');
});

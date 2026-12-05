/** @jest-environment node */
// jest.mock takes relative paths: the SWC transform rewrites @/ only in imports.
// The waitlist must not reveal whether an address is registered, and every email it sends
// must be recorded so the 1-per-day cap holds for repeat submissions too.

import { NextRequest } from 'next/server';

const inserts: { table: string; row: Record<string, unknown> }[] = [];
let leadInsertError: { code: string } | null = null;
let emailsToday = 0;
let existingSide = 'worker';
const EXISTING_ID = '6f1c1d1e-0000-4000-8000-000000000001';

jest.mock('../lib/utils/ratelimit', () => ({
  getClientIP: () => '203.0.113.1',
  checkRateLimit: async () => ({ allowed: true }),
}));
jest.mock('../lib/email/resend', () => ({
  sendEmail: jest.fn(async () => ({ success: true, emailId: 're_1' })),
}));
jest.mock('../lib/supabase/server', () => {
  const query = (table: string) => {
    const q: Record<string, unknown> = {
      insert: (row: Record<string, unknown>) => {
        inserts.push({ table, row });
        return q;
      },
      select: () => q,
      update: () => q,
      eq: () => q,
      gte: async () => ({ count: emailsToday }),
      maybeSingle: async () => ({ data: { id: EXISTING_ID, side: existingSide }, error: null }),
      single: async () =>
        table === 'waitlist_leads' && leadInsertError
          ? { data: null, error: leadInsertError }
          : { data: { id: 'lead-1' }, error: null },
      then: (resolve: (v: unknown) => void) => resolve({ error: null }),
    };
    return q;
  };
  return { supabaseServer: { from: query } };
});

import { POST } from '@/app/api/waitlist/route';
import { sendEmail } from '@/lib/email/resend';

function post(body: Record<string, unknown>) {
  return POST(
    new NextRequest('https://www.authentyc.ai/api/waitlist', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
  );
}

const signup = (email: string) => post({ side: 'worker', email, job_role: 'developer', consent: true });

beforeEach(() => {
  inserts.length = 0;
  leadInsertError = null;
  emailsToday = 0;
  existingSide = 'worker';
  process.env.RESEND_API_KEY = 'test';
  process.env.WORKTEST_SECRET = 'test-secret';
  (sendEmail as jest.Mock).mockClear();
});

it('answers a duplicate exactly like a new signup', async () => {
  const fresh = await (await signup('new@example.com')).json();
  leadInsertError = { code: '23505' };
  const dup = await (await signup('new@example.com')).json();
  expect(dup).toEqual(fresh);
  expect(fresh).not.toHaveProperty('position');
});

it('records the duplicate notice so the daily cap applies to it', async () => {
  leadInsertError = { code: '23505' };
  await signup('dup@example.com');
  expect(inserts).toContainEqual({
    table: 'email_jobs',
    row: expect.objectContaining({ email_type: 'reminder', recipient_email: 'dup@example.com' }),
  });
  expect(sendEmail).toHaveBeenCalledTimes(1);
});

it('sends nothing once the address got an email in the last day', async () => {
  leadInsertError = { code: '23505' };
  emailsToday = 1;
  await signup('dup@example.com');
  expect(sendEmail).not.toHaveBeenCalled();
});

it('stores emails lowercased so case variants are the same lead', async () => {
  await signup('  MiXeD@Example.com ');
  expect(inserts[0]).toEqual({
    table: 'waitlist_leads',
    row: expect.objectContaining({ email: 'mixed@example.com' }),
  });
});

it('stores the employer country and the policy version, but not the consent flag', async () => {
  await post({ side: 'employer', email: 'boss@example.com', job_role: 'customer_support', country: 'SG', consent: true });
  const row = inserts[0].row;
  expect(row).toMatchObject({ side: 'employer', job_role: 'customer_support', country: 'SG', consent_version: '2026-12-05' });
  expect(row).not.toHaveProperty('consent');
});

it('stores no country for a worker even if one is sent', async () => {
  await post({ side: 'worker', email: 'w@example.com', job_role: 'developer', country: 'SG', consent: true });
  expect(inserts[0].row).toMatchObject({ side: 'worker', country: null });
});

it.each([
  ['no consent', { side: 'worker', email: 'a@example.com', job_role: 'developer', consent: false }],
  ['an unknown side', { side: 'agency', email: 'a@example.com', job_role: 'developer', consent: true }],
  ['an employer without a country', { side: 'employer', email: 'a@example.com', job_role: 'developer', consent: true }],
  ['an EU employer', { side: 'employer', email: 'a@example.com', job_role: 'developer', country: 'DE', consent: true }],
])('rejects %s without storing or emailing', async (_, body) => {
  const response = await post(body);
  expect(response.status).toBe(400);
  expect(inserts).toHaveLength(0);
  expect(sendEmail).not.toHaveBeenCalled();
});

const sentHtml = () => (sendEmail as jest.Mock).mock.calls[0][0].html as string;

it("puts a new worker's test link in the welcome email", async () => {
  await signup('w@example.com');
  expect(sentHtml()).toContain('https://www.authentyc.ai/id/tes/lead-1.');
});

it('sends a registered worker their test link again', async () => {
  leadInsertError = { code: '23505' };
  await signup('w@example.com');
  expect(sentHtml()).toContain(`/id/tes/${EXISTING_ID}.`);
});

it('sends no test link to employers', async () => {
  await post({ side: 'employer', email: 'boss@example.com', job_role: 'developer', country: 'US', consent: true });
  expect(sentHtml()).not.toContain('/id/tes/');
  leadInsertError = { code: '23505' };
  existingSide = 'employer';
  (sendEmail as jest.Mock).mockClear();
  await signup('boss@example.com');
  expect(sentHtml()).not.toContain('/id/tes/');
});

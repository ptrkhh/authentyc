/** @jest-environment node */
// jest.mock takes relative paths: the SWC transform rewrites @/ only in imports.
// The waitlist must not reveal whether an address is registered, and every email it sends
// must be recorded so the 1-per-day cap holds for repeat submissions too.

import { NextRequest } from 'next/server';

const inserts: { table: string; row: Record<string, unknown> }[] = [];
let leadInsertError: { code: string } | null = null;
let emailsToday = 0;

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
      single: async () =>
        table === 'waitlist_leads' && leadInsertError
          ? { data: null, error: leadInsertError }
          : { data: { id: 'lead-1' }, error: null },
      then: (resolve: (v: unknown) => void) => resolve({ error: null }),
    };
    return q;
  };
  return {
    supabaseServer: { from: query, rpc: async () => ({ data: 7 }) },
  };
});

import { POST } from '@/app/api/waitlist/route';
import { sendEmail } from '@/lib/email/resend';

function signup(email: string) {
  return POST(
    new NextRequest('https://www.authentyc.ai/api/waitlist', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email, interests: ['dating'] }),
    })
  );
}

beforeEach(() => {
  inserts.length = 0;
  leadInsertError = null;
  emailsToday = 0;
  process.env.RESEND_API_KEY = 'test';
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

/**
 * Work-test links: /id/tes/<lead id>.<signature>. The signature is an HMAC of the lead id, so
 * links need no storage, a resent email carries the same link, and deleting the lead kills it.
 */

import { createHmac, timingSafeEqual } from 'node:crypto';
import { SITE_URL } from '@/lib/constants';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function sign(leadId: string): string {
  const secret = process.env.WORKTEST_SECRET;
  if (!secret) throw new Error('WORKTEST_SECRET is not set');
  return createHmac('sha256', secret).update(`worktest:${leadId}`).digest('base64url').slice(0, 22);
}

export function testUrl(leadId: string): string {
  return `${SITE_URL}/id/tes/${leadId}.${sign(leadId)}`;
}

/** The lead id if the token is genuine, otherwise null. */
export function leadIdFromToken(token: string): string | null {
  const [leadId, signature, extra] = token.split('.');
  if (extra !== undefined || !signature || !UUID.test(leadId)) return null;
  const expected = Buffer.from(sign(leadId));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected) ? leadId : null;
}

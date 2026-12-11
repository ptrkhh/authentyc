/**
 * Work-test links: /test/<developer id>.<signature>. The signature is an HMAC of the developer id,
 * so links need no storage, a resent email carries the same link, and deleting the developer kills it.
 */

import { createHmac, timingSafeEqual } from 'node:crypto';
import { SITE_URL } from '@/lib/constants';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

function sign(developerId: string): string {
  const secret = process.env.WORKTEST_SECRET;
  if (!secret) throw new Error('WORKTEST_SECRET is not set');
  return createHmac('sha256', secret).update(`worktest:${developerId}`).digest('base64url').slice(0, 22);
}

/** `base` is the site the developer signed up on: both serve the test. */
export function testUrl(developerId: string, base: string = SITE_URL): string {
  return `${base}/test/${developerId}.${sign(developerId)}`;
}

/** The developer id if the token is genuine, otherwise null. */
export function developerIdFromToken(token: string): string | null {
  const [developerId, signature, extra] = token.split('.');
  if (extra !== undefined || !signature || !UUID.test(developerId)) return null;
  const expected = Buffer.from(sign(developerId));
  const given = Buffer.from(signature);
  return given.length === expected.length && timingSafeEqual(given, expected) ? developerId : null;
}

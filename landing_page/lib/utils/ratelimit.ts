/**
 * Rate Limiting
 *
 * IP-based rate limiting using Supabase.
 *
 * Fail-closed: if the count is unavailable this throws, and the caller answers 500.
 */

import { NextRequest } from 'next/server';
import { supabaseServer } from '../supabase/server';

/**
 * Extract client IP from request headers.
 *
 * Prefers x-real-ip (set by Vercel's edge network, trustworthy).
 * Falls back to first IP in x-forwarded-for (validated format).
 */
export function getClientIP(request: NextRequest): string {
  const realIp = request.headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }

  const forwardedFor = request.headers.get('x-forwarded-for');
  if (forwardedFor) {
    const firstIp = forwardedFor.split(',')[0].trim();
    if (/^[\d.:a-fA-F]+$/.test(firstIp)) {
      return firstIp;
    }
  }

  return 'unknown';
}

/** Counts this request, then says whether it is within `limit` per window. Windows start on the clock: a day's at 00:00 UTC. */
export async function checkRateLimit(identifier: string, endpoint: string, limit: number, windowMs: number): Promise<{ allowed: boolean }> {
  const { data, error } = await supabaseServer.rpc('use_rate_limit', {
    p_identifier: identifier,
    p_endpoint: endpoint,
    p_seconds: windowMs / 1000,
  });
  if (error) throw error;
  return { allowed: data <= limit };
}

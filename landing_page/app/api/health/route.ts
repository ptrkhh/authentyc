/**
 * Health Check API Route
 *
 * GET /api/health
 * Returns basic status for unauthenticated requests.
 * Returns full diagnostics (table names, connectivity) only with valid auth.
 *
 * Auth: Bearer token via HEALTH_CHECK_SECRET env var.
 */

import { NextRequest, NextResponse } from 'next/server';
import { openProblems } from '@/lib/lvc/play';
import { supabaseServer } from '@/lib/supabase/server';

const DAILY_FROM = '2027-01-04'; // from this day on, a new practice problem opens every day

interface TableStatus {
  name: string;
  accessible: boolean;
}

interface HealthResponse {
  status: string;
  timestamp: string;
  service: string;
  game?: string; // why nobody can play, or why there is nothing new
  database?: {
    connected: boolean;
    tables: TableStatus[];
    error?: string;
  };
}

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const expectedToken = process.env.HEALTH_CHECK_SECRET;
  const isAuthorized = !!(expectedToken && authHeader === `Bearer ${expectedToken}`);

  const checks: HealthResponse = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'authentyc-landing-page',
  };

  try {
    const tables = ['developers', 'employers', 'test_sessions', 'rate_limits', 'email_jobs', 'lvc_problems', 'lvc_attempts'];

    if (isAuthorized) {
      checks.database = { connected: false, tables: [] };
    }

    let allAccessible = true;

    for (const table of tables) {
      const { error } = await supabaseServer
        .from(table)
        .select('count')
        .limit(0);

      if (error) {
        allAccessible = false;
        checks.status = 'degraded';
        if (isAuthorized && checks.database) {
          checks.database.tables.push({ name: table, accessible: false });
        }
      } else if (isAuthorized && checks.database) {
        checks.database.tables.push({ name: table, accessible: true });
      }
    }

    // Failed sign-up emails since the last daily check (it can run hours late): a 503 makes GitHub email the owner.
    const failed = await supabaseServer
      .from('email_jobs')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'failed')
      .gte('created_at', new Date(Date.now() - 26 * 3_600_000).toISOString());
    if (failed.error || failed.count) checks.status = 'degraded';

    // Read only: no move is played and the AI is not asked.
    const [newest] = await openProblems();
    const today = checks.timestamp.slice(0, 10);
    if (!newest || (today >= DAILY_FROM && newest.publish_on !== today)) {
      checks.status = 'degraded';
      checks.game = newest ? 'No new problem today.' : 'No open problem.';
    }

    if (isAuthorized && checks.database) {
      checks.database.connected = allAccessible;
    }

  } catch {
    checks.status = 'error';
    if (isAuthorized) {
      checks.database = { connected: false, tables: [], error: 'Connection failed' };
    }
  }

  const statusCode = checks.status === 'ok' ? 200 : 503;

  return NextResponse.json(checks, { status: statusCode });
}

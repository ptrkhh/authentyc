import { headers } from 'next/headers';
import { after } from 'next/server';
import { supabaseServer } from '@/lib/supabase/server';

type Query = Record<string, string | string[] | undefined>;

const BOT = /bot|crawl|spider|preview|facebookexternalhit|whatsapp|curl|python|headless|monitor/i;
const clean = (value: unknown) => (typeof value === 'string' ? value.toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 40) : '');

/** Where a visit came from: the link's UTM tags, else the linking site, else "direct". Null for bots. */
export function viewSource(visitor: Pick<Headers, 'get'>, query: Query): string | null {
  if (BOT.test(visitor.get('user-agent') ?? 'bot')) return null;
  const tags = [clean(query.utm_source), clean(query.utm_content)].filter(Boolean).join('/');
  if (tags) return tags;
  try {
    const from = new URL(visitor.get('referer') ?? '').host;
    return from === visitor.get('host') ? 'internal' : clean(from) || 'direct';
  } catch {
    return 'direct';
  }
}

/** Counts a page view after the page is sent. Stores no IP address, cookie or player ID. */
export async function countView(path: string, searchParams: Promise<Query>) {
  const source = viewSource(await headers(), await searchParams);
  if (!source) return;
  after(async () => {
    const { error } = await supabaseServer.rpc('count_view', { p_path: path, p_source: source });
    if (error) console.error('count_view failed:', error.message);
  });
}

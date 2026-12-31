import { headers } from 'next/headers';
import { ReportView } from '@/components/ReportView';
import { pageLang } from '@/lib/lvc/metadata';
import { inLang } from '@/lib/lvc/strings';

type Query = Record<string, string | string[] | undefined>;

/** The pages whose visits count. The problem pages count too: app/api/view checks that the problem is open. */
export const PAGES = ['/lvc', '/lvc/problems', '/ai-coding-interviews', '/practice-coding-with-ai', '/vague-prompt-study'] as const;
export const PROBLEM = '/lvc/problems/';
type Page = (typeof PAGES)[number] | `${typeof PROBLEM}${string}`;

const BOT = /bot|crawl|spider|preview|facebookexternalhit|whatsapp|curl|python|headless|monitor/i;
export const isBot = (visitor: Pick<Headers, 'get'>) => BOT.test(visitor.get('user-agent') ?? 'bot');
const clean = (value: unknown) => (typeof value === 'string' ? value.toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 40) : '');

/** Where a visit came from: our own pages, else the link's UTM tags, else the linking site, else "direct". Null for bots. */
export function viewSource(visitor: Pick<Headers, 'get'>, query: Query): string | null {
  if (isBot(visitor)) return null;
  const referer = visitor.get('referer') ?? '';
  const from = URL.canParse(referer) ? new URL(referer).host : '';
  // Before the tags: the language switch keeps them, and one visitor would count twice.
  if (from && from === visitor.get('host')) return 'internal';
  const tags = [clean(query.utm_source), clean(query.utm_content)].filter(Boolean).join('/');
  return tags || clean(from) || 'direct';
}

/** Counts a visit once the page has been looked at for a few seconds. `path` is the English one. Stores no IP address, cookie or player ID. */
export async function CountView({ path, searchParams }: { path: Page; searchParams: Promise<Query> }) {
  const source = viewSource(await headers(), await searchParams);
  return source && <ReportView path={inLang(path, await pageLang())} source={source} />;
}

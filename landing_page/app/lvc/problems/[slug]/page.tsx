import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { Machine } from '@/components/lvc/Machine';
import { Play } from '@/components/lvc/Play';
import { LVC_URL } from '@/lib/constants';
import { isServed } from '@/lib/countries';
import { practiceMetadata } from '@/lib/lvc/metadata';
import { aiIsOff, loadAttempt, loadProblem, nextProblemDay, timeUntil, viewOf } from '@/lib/lvc/play';
import { CountView } from '@/lib/views';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};
const problemOf = cache(loadProblem);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const problem = await problemOf((await params).slug);
  if (!problem) return {};
  return practiceMetadata(
    problem.title,
    `${problem.statement.split(/(?<=\.)\s/)[0]} Find the rules nobody wrote down, then prompt an AI to match them. Free vibe coding practice, no sign-up.`,
    `/lvc/problems/${problem.slug}`,
    `/lvc/problems/${problem.slug}/opengraph-image`,
  );
}

export default async function ProblemPage({ params, searchParams }: Props) {
  const problem = await problemOf((await params).slug);
  if (!problem) notFound();
  const attempt = await loadAttempt((await cookies()).get('lvc_player')?.value, problem.slug);
  const visitor = await headers();
  const [next, aiOff] = await Promise.all([nextProblemDay(), aiIsOff()]);
  // A challenge link carries the friend's number of moves and whether it was by hand, and nothing else from the link is shown.
  const query = await searchParams;
  const beat = Number(query.beat);
  const beatByHand = query.by === 'hand';
  const home = visitor.get('host') === new URL(LVC_URL).host ? '/' : '/lvc';
  return (
    <main id="main-content" className="mx-auto max-w-6xl px-6 pb-12 pt-3 sm:pt-12">
      <CountView path={`/lvc/problems/${problem.slug}`} searchParams={searchParams} />
      <Machine slug={problem.slug} className="float-right -mt-2 ml-4 h-8 sm:-mt-6 sm:h-24" />
      <p className="mb-1 text-sm text-muted-foreground sm:mb-6">
        <a href={home} className="font-semibold text-brand-primary underline underline-offset-4">
          LeetVibeCode
        </a>{' '}
        ·{' '}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Back would show an old game */}
        <a href="/lvc/problems" className="underline underline-offset-4">
          Problems
        </a>
      </p>
      {isServed(visitor) ? <Play initial={viewOf(problem, attempt)} beat={Number.isInteger(beat) && beat >= (beatByHand ? 1 : 2) && beat <= 99 ? beat : undefined} beatByHand={beatByHand} next={next && timeUntil(next)} aiOff={aiOff} inIndonesia={visitor.get('x-vercel-ip-country') === 'ID'} /> : <p>LeetVibeCode is not available in your country yet.</p>}
    </main>
  );
}

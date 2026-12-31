import { cookies, headers } from 'next/headers';
import { Machine } from '@/components/lvc/Machine';
import { LVC_URL } from '@/lib/constants';
import { isServed } from '@/lib/countries';
import { practiceMetadata } from '@/lib/lvc/metadata';
import { listProblems, timeUntil, UUID } from '@/lib/lvc/play';
import { CountView } from '@/lib/views';

export const dynamic = 'force-dynamic';

export const metadata = practiceMetadata(
  'Vibe coding practice problems',
  'Vibe coding problems you solve by prompting an AI. Each old system hides a few rules: find them, then get the AI to match. Free, no sign-up.',
  '/lvc/problems',
);

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ProblemsPage({ searchParams }: Props) {
  const player = (await cookies()).get('lvc_player')?.value;
  const { problems, solved, next } = await listProblems(player);
  const visitor = await headers();
  const home = visitor.get('host') === new URL(LVC_URL).host ? '/' : '/lvc';
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-16">
      <CountView path="/lvc/problems" searchParams={searchParams} />
      <p className="mb-8 text-sm text-muted-foreground">
        <a href={home} className="font-semibold text-brand-primary underline underline-offset-4">
          LeetVibeCode
        </a>
      </p>
      <h1 className="font-display text-3xl font-bold">Vibe coding practice problems</h1>
      <p className="mt-4 text-muted-foreground">
        Each problem is an old system with secret rules. Run it to find them, then tell the AI what to build. You can&apos;t
        type code: you prompt the built-in AI, the same one for every player. Free, unranked, no sign-up.
      </p>
      {solved.count + solved.byHand > 0 && (
        <p className="mt-6">
          Of the newest {solved.of} problems you solved{' '}
          {[solved.count && `${solved.count} with the AI`, solved.byHand && `${solved.byHand} by hand`].filter(Boolean).join(' and ')}.{solved.beatAi > 0 && ` You beat the AI player on ${solved.beatAi}.`}
          {solved.count + solved.byHand < solved.of && ' The others are still open.'}
        </p>
      )}
      {!isServed(visitor) && <p className="mt-6 font-semibold">LeetVibeCode is not available in your country yet.</p>}
      <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
        {problems.map((p) => (
          <li key={p.slug} className="flex items-center gap-4 py-3">
            <Machine slug={p.slug} className="h-11 shrink-0" />
            <div className="flex min-w-0 grow flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              {/* Not next/link: Back would show the list as it was before the game. */}
              <a href={`/lvc/problems/${p.slug}`} className="font-semibold underline-offset-4 hover:underline">
                {p.title}
              </a>
              <span className="text-sm text-muted-foreground">
                {[
                  p.isNew && 'New today',
                  p.difficulty,
                  ...p.tags,
                  p.moves && `Accepted in ${p.moves} moves`,
                  p.moves && p.aiMoves && `AI player: ${p.aiMoves}`,
                  p.byHand && `Solved by hand in ${p.byHand} ${p.byHand === 1 ? 'move' : 'moves'}`,
                  p.moves === null && !p.byHand && 'Tried',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </div>
          </li>
        ))}
      </ul>
      {next && (
        <p className="mt-6 text-sm text-muted-foreground">
          The next problem comes in {timeUntil(next)}.
        </p>
      )}
      <p className="mt-6 text-sm text-muted-foreground">
        Preparing for a job?{' '}
        <a href="/ai-coding-interviews" className="underline underline-offset-4">
          Which companies let you use AI in a coding interview
        </a>
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        Is it the model or the prompt?{' '}
        <a href="/vague-prompt-study" className="underline underline-offset-4">
          What four AI models did with vague descriptions
        </a>
      </p>
      {player && UUID.test(player) && (
        <details className="mt-8 text-xs text-muted-foreground">
          <summary className="cursor-pointer">See or delete your games</summary>
          <p className="mt-2 [overflow-wrap:anywhere]">
            Your player ID is {player}. To see or delete your games, email it to{' '}
            <a href="mailto:hello@authentyc.ai" className="underline">
              hello@authentyc.ai
            </a>
            .
          </p>
        </details>
      )}
    </main>
  );
}

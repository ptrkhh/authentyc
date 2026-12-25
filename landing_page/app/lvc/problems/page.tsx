import { cookies, headers } from 'next/headers';
import Link from 'next/link';
import { LVC_URL } from '@/lib/constants';
import { practiceMetadata } from '@/lib/lvc/metadata';
import { listProblems, UUID } from '@/lib/lvc/play';
import { countView } from '@/lib/views';

export const dynamic = 'force-dynamic';

export const metadata = practiceMetadata(
  'Practice problems',
  'Coding problems you solve by prompting an AI. Each old system hides a few rules: find them, then get the AI to match. Free, no sign-up.',
  '/lvc/problems',
);

const hoursUntil = (day: string) => {
  const hours = Math.ceil((Date.parse(day) - Date.now()) / 3_600_000);
  return hours === 1 ? 'less than an hour' : hours <= 48 ? `${hours} hours` : `${Math.ceil(hours / 24)} days`;
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ProblemsPage({ searchParams }: Props) {
  await countView('/lvc/problems', searchParams);
  const player = (await cookies()).get('lvc_player')?.value;
  const { problems, next } = await listProblems(player);
  const home = (await headers()).get('host') === new URL(LVC_URL).host ? '/' : '/lvc';
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-16">
      <p className="mb-8 text-sm text-muted-foreground">
        <a href={home} className="font-semibold text-brand-primary underline underline-offset-4">
          LeetVibeCode
        </a>
      </p>
      <h1 className="font-display text-3xl font-bold">Practice problems</h1>
      <p className="mt-4 text-muted-foreground">
        Each problem is an old system with secret rules. Run it to find them, then tell the AI what to build. You can&apos;t
        type code: you prompt the built-in AI, the same one for every player. Free, unranked, no sign-up.
      </p>
      <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
        {problems.map((p) => (
          <li key={p.slug} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4">
            <Link href={`/lvc/problems/${p.slug}`} className="font-semibold underline-offset-4 hover:underline">
              {p.title}
            </Link>
            <span className="text-sm text-muted-foreground">
              {[p.isNew && 'New today', p.difficulty, ...p.tags, p.status].filter(Boolean).join(' · ')}
            </span>
          </li>
        ))}
      </ul>
      {next && (
        <p className="mt-6 text-sm text-muted-foreground">
          {/* A day starts at 00:00 UTC, 07:00 in Jakarta. */}
          The next problem comes in {hoursUntil(next)}.
        </p>
      )}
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

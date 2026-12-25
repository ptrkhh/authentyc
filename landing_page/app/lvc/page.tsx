import type { Metadata } from 'next';
import Link from 'next/link';
import { Landing } from '@/components/landing/Landing';
import { Leaderboard } from '@/components/lvc/Leaderboard';
import { LVC_URL } from '@/lib/constants';
import { LVC_COPY } from '@/lib/copy';
import { countView } from '@/lib/views';

// The leaderboard is read on every visit, and the build has no database.
export const dynamic = 'force-dynamic';

const title = 'LeetVibeCode: can you beat AI alone?';
const description =
  'Free coding challenges with any AI, agents included. Probe undocumented old code, build, and see your score next to what AI alone scores. Public leaderboard.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: LVC_URL },
  openGraph: { title, description, url: LVC_URL, siteName: 'LeetVibeCode', locale: 'en_US', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** LeetVibeCode's home. middleware.ts serves it at / on LeetVibeCode's host. */
export default async function LeetVibeCodeHome({ searchParams }: Props) {
  await countView('/lvc', searchParams);
  return (
    <Landing copy={LVC_COPY}>
      <h2 className="font-display text-3xl font-semibold">Practice first, no sign-up</h2>
      <p className="mt-4 max-w-3xl text-muted-foreground">
        A robot vacuum, a hotel elevator, an arcade scoreboard: old systems with rules that nobody wrote down. Find the
        rules, then explain them to an AI that writes the code. Everyone gets the same AI, and you see how an AI agent did
        on the same problem.
      </p>
      <Link href="/lvc/problems" className="mb-16 mt-4 inline-block font-semibold text-brand-primary underline underline-offset-4">
        Play a practice problem
      </Link>
      <Leaderboard />
    </Landing>
  );
}

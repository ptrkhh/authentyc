import type { Metadata } from 'next';
import { Landing } from '@/components/landing/Landing';
import { Leaderboard } from '@/components/lvc/Leaderboard';
import { LVC_URL } from '@/lib/constants';
import { LVC_COPY } from '@/lib/copy';
import { newToday } from '@/lib/lvc/play';
import { CountView } from '@/lib/views';

// The leaderboard is read on every visit, and the build has no database.
export const dynamic = 'force-dynamic';

const title = 'LeetVibeCode: this old machine has a secret. Can you find it?';
const description =
  'A free puzzle for people who code with AI: find the secret rules, tell the AI, and hidden tests check its code. No sign-up. Or take the scored challenge and see if you beat AI alone.';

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
  // The page opens without the database too, with the button from the copy.
  const today = await newToday().catch((error) => console.error('[lvc] could not read the new problem', error));
  const { hero } = LVC_COPY;
  const cta = today && { ...hero.cta!, label: `Play ${today.title}`, href: `/lvc/problems/${today.slug}` };
  return (
    <Landing copy={cta ? { ...LVC_COPY, hero: { ...hero, cta } } : LVC_COPY}>
      <Leaderboard />
      <CountView path="/lvc" searchParams={searchParams} />
    </Landing>
  );
}

import type { Metadata } from 'next';
import { Landing } from '@/components/landing/Landing';
import { Leaderboard } from '@/components/lvc/Leaderboard';
import { LVC_URL } from '@/lib/constants';
import { LVC_COPY } from '@/lib/copy';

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

/** LeetVibeCode's home. middleware.ts serves it at / on LeetVibeCode's host. */
export default function LeetVibeCodeHome() {
  return (
    <Landing copy={LVC_COPY}>
      <Leaderboard />
    </Landing>
  );
}

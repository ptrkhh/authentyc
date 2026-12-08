import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { WorkTest } from '@/components/worktest/WorkTest';
import { LVC_URL } from '@/lib/constants';
import { loadTest, viewOf } from '@/lib/worktest/session';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Your challenge | LeetVibeCode',
  robots: { index: false, follow: false },
  // The address of this page is the developer's key to their test: never send it to other sites.
  referrer: 'no-referrer',
};

export default async function WorkTestPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const test = await loadTest(token);
  const h = await headers();
  const host = h.get('host');
  // Both sites serve the test; LeetVibeCode's home is / on its own host and /lvc on Authentyc's.
  const home = host === new URL(LVC_URL).host ? '/' : '/lvc';
  // Agents call the API on the host the developer is on. Previews sit behind Vercel's login, which lets an
  // agent's curl through only with the project's bypass secret; production never shows it.
  const api = {
    base: `${h.get('x-forwarded-proto') ?? 'https'}://${host}`,
    bypass: process.env.VERCEL_ENV === 'preview' ? process.env.VERCEL_AUTOMATION_BYPASS_SECRET : undefined,
  };

  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-16">
      <p className="mb-8 text-sm text-muted-foreground">
        <a href={home} className="font-semibold text-brand-primary underline underline-offset-4">
          LeetVibeCode
        </a>{' '}
        · a coding challenge by Authentyc
      </p>
      {test ? (
        <WorkTest token={token} initial={await viewOf(test)} leaderboardUrl={`${home}#leaderboard`} api={api} />
      ) : (
        <>
          <h1 className="font-display text-3xl font-bold">This link is not valid</h1>
          <p className="mt-4 text-muted-foreground">
            Copy the whole link from our email. If it still does not work, sign up again with the same email address
            and we will send the link again.
          </p>
        </>
      )}
    </main>
  );
}

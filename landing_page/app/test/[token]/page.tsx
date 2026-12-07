import type { Metadata } from 'next';
import Link from 'next/link';
import { WorkTest } from '@/components/worktest/WorkTest';
import { loadTest, viewOf } from '@/lib/worktest/session';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Work test | Authentyc',
  robots: { index: false, follow: false },
  // The address of this page is the developer's key to their test: never send it to other sites.
  referrer: 'no-referrer',
};

export default async function WorkTestPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const test = await loadTest(token);

  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-16">
      <Link href="/developers" className="mb-8 inline-block text-sm text-brand-primary underline underline-offset-4">
        ← Authentyc
      </Link>
      {test ? (
        <WorkTest token={token} initial={await viewOf(test)} />
      ) : (
        <>
          <h1 className="font-display text-3xl font-bold">This link is not valid</h1>
          <p className="mt-4 text-muted-foreground">
            Copy the whole link from our email. If it still does not work, sign up again at authentyc.ai/developers with
            the same email address and we will send the link again.
          </p>
        </>
      )}
    </main>
  );
}

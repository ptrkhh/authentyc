import type { Metadata } from 'next';
import Link from 'next/link';
import { WorkTest } from '@/components/worktest/WorkTest';
import { findInvite, getTestCases } from '@/lib/worktest/server';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Tes kerja | Authentyc',
  robots: { index: false, follow: false },
  // The address of this page is the worker's key to their test: never send it to other sites.
  referrer: 'no-referrer',
};

export default async function WorkTestPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const invite = await findInvite(token);
  const examples = invite && !invite.submitted && invite.task.kind === 'code' ? (await getTestCases(invite.task.id, false)).examples : [];

  return (
    <main id="main-content" lang="id" className="mx-auto max-w-3xl px-6 py-16">
      <Link href="/id" className="mb-8 inline-block text-sm text-brand-primary underline underline-offset-4">
        ← Authentyc
      </Link>
      {!invite ? (
        <>
          <h1 className="font-display text-3xl font-bold">Link tidak valid</h1>
          <p className="mt-4 text-muted-foreground">
            Salin seluruh link dari email kami. Jika masih tidak bisa, daftar lagi di authentyc.ai/id dengan email yang
            sama, dan kami kirim ulang link-nya.
          </p>
        </>
      ) : invite.submitted ? (
        <>
          <h1 className="font-display text-3xl font-bold">Tes kerjamu sudah kami terima</h1>
          <p className="mt-4 text-muted-foreground">
            Mulai Januari 2027, perusahaan bisa melihat profilmu. Kami akan mengabarimu lewat email.
          </p>
        </>
      ) : (
        <WorkTest token={token} task={invite.task} examples={examples} />
      )}
    </main>
  );
}

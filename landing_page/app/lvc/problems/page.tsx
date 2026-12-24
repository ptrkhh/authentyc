import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import Link from 'next/link';
import { LVC_URL } from '@/lib/constants';
import { listProblems } from '@/lib/lvc/play';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Practice problems | LeetVibeCode',
  description: 'Coding problems you solve by prompting an AI. Each old system hides a few rules: find them, then get the AI to match.',
};

export default async function ProblemsPage() {
  const problems = await listProblems((await cookies()).get('lvc_player')?.value);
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
        You can&apos;t type code here: you prompt the built-in AI, the same one for every player. Each problem&apos;s old system
        follows a few rules its statement leaves out. Run it on inputs of your choice to find them, then get the AI to match. Practice is free and
        unranked, and needs no sign-up.
      </p>
      <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
        {problems.map((p) => (
          <li key={p.slug} className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 py-4">
            <Link href={`/lvc/problems/${p.slug}`} className="font-semibold underline-offset-4 hover:underline">
              {p.title}
            </Link>
            <span className="text-sm text-muted-foreground">
              {[p.difficulty, ...p.tags, p.status].filter(Boolean).join(' · ')}
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}

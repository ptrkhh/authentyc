import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import { homePath, IndonesianHint, LangSwitch, otherLanguage } from '@/components/lvc/Languages';
import { Machine } from '@/components/lvc/Machine';
import { Play } from '@/components/lvc/Play';
import { isServed } from '@/lib/countries';
import { pageLang, practiceMetadata } from '@/lib/lvc/metadata';
import { aiIsOff, loadAttempt, loadProblem, nextProblemDay, textOf, timeUntil, viewOf } from '@/lib/lvc/play';
import { inLang, STRINGS } from '@/lib/lvc/strings';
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
  const lang = await pageLang();
  const { title, statement } = textOf(problem, lang);
  return practiceMetadata(
    title,
    STRINGS[lang].meta.problemDescription(statement.split(/(?<=\.)\s/)[0]),
    `/lvc/problems/${problem.slug}`,
    `/lvc/problems/${problem.slug}/opengraph-image`,
    lang,
  );
}

export default async function ProblemPage({ params, searchParams }: Props) {
  const problem = await problemOf((await params).slug);
  if (!problem) notFound();
  const lang = await pageLang();
  const t = STRINGS[lang];
  const attempt = await loadAttempt((await cookies()).get('lvc_player')?.value, problem.slug);
  const visitor = await headers();
  const [next, aiOff] = await Promise.all([nextProblemDay(), aiIsOff()]);
  // A challenge link carries the friend's number of moves and whether it was by hand, and nothing else from the link is shown.
  const query = await searchParams;
  const beat = Number(query.beat);
  const beatByHand = query.by === 'hand';
  const other = otherLanguage(visitor, lang, `/lvc/problems/${problem.slug}`, query);
  return (
    <main id="main-content" className="mx-auto max-w-6xl px-6 pb-12 pt-3 sm:pt-12">
      <CountView path={`/lvc/problems/${problem.slug}`} searchParams={searchParams} />
      <Machine slug={problem.slug} className="float-right -mt-2 ml-4 h-8 sm:-mt-6 sm:h-24" />
      <IndonesianHint visitor={visitor} lang={lang} href={other} className="mb-1 sm:mb-4" />
      <p className="mb-1 text-xs text-muted-foreground sm:mb-6 sm:text-sm">
        <a href={homePath(visitor, lang)} className="font-semibold text-brand-primary underline underline-offset-4">
          LeetVibeCode
        </a>{' '}
        ·{' '}
        <a href={inLang('/lvc/problems', lang)} className="underline underline-offset-4">
          {t.list.problems}
        </a>{' '}
        · <LangSwitch lang={lang} href={other} />
      </p>
      {isServed(visitor) ? (
        <Play
          lang={lang}
          initial={viewOf(problem, attempt, lang)}
          beat={Number.isInteger(beat) && beat >= (beatByHand ? 1 : 2) && beat <= 99 ? beat : undefined}
          beatByHand={beatByHand}
          next={next && timeUntil(next, lang)}
          aiOff={aiOff}
          inIndonesia={visitor.get('x-vercel-ip-country') === 'ID'}
        />
      ) : (
        <p>{t.notServed}</p>
      )}
    </main>
  );
}

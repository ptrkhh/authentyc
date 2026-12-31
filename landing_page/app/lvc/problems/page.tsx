import { cookies, headers } from 'next/headers';
import { homePath, IndonesianHint, LangSwitch, otherLanguage } from '@/components/lvc/Languages';
import { Machine } from '@/components/lvc/Machine';
import { Rich } from '@/components/lvc/Rich';
import { isServed } from '@/lib/countries';
import { pageLang, practiceMetadata } from '@/lib/lvc/metadata';
import { listProblems, timeUntil, UUID } from '@/lib/lvc/play';
import { inLang, STRINGS } from '@/lib/lvc/strings';
import { CountView } from '@/lib/views';

export const dynamic = 'force-dynamic';

export async function generateMetadata() {
  const lang = await pageLang();
  const { listTitle, listDescription } = STRINGS[lang].meta;
  return practiceMetadata(listTitle, listDescription, '/lvc/problems', undefined, lang);
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ProblemsPage({ searchParams }: Props) {
  const lang = await pageLang();
  const t = STRINGS[lang];
  const path = inLang('/lvc/problems', lang);
  const player = (await cookies()).get('lvc_player')?.value;
  const { problems, solved, next } = await listProblems(player, lang);
  const visitor = await headers();
  const other = otherLanguage(visitor, lang, '/lvc/problems', await searchParams);
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-16">
      <CountView path="/lvc/problems" searchParams={searchParams} />
      <IndonesianHint visitor={visitor} lang={lang} href={other} className="mb-4" />
      <p className="mb-8 text-sm text-muted-foreground">
        <a href={homePath(visitor, lang)} className="font-semibold text-brand-primary underline underline-offset-4">
          LeetVibeCode
        </a>{' '}
        · <LangSwitch lang={lang} href={other} />
      </p>
      <h1 className="font-display text-3xl font-bold">{t.list.title}</h1>
      <p className="mt-4 text-muted-foreground">{t.list.intro}</p>
      {solved.count + solved.byHand > 0 && (
        <p className="mt-6">
          {[
            t.list.solved(solved.of, solved.count, solved.byHand),
            solved.beatAi > 0 && t.list.beatAi(solved.beatAi),
            solved.count + solved.byHand < solved.of && t.list.othersOpen,
          ]
            .filter(Boolean)
            .join(' ')}
        </p>
      )}
      {!isServed(visitor) && <p className="mt-6 font-semibold">{t.notServed}</p>}
      <ul className="mt-8 divide-y divide-white/10 border-y border-white/10">
        {problems.map((p) => (
          <li key={p.slug} className="flex items-center gap-4 py-3">
            <Machine slug={p.slug} className="h-11 shrink-0" />
            <div className="flex min-w-0 grow flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              {/* Not next/link: Back would show the list as it was before the game. */}
              <a href={`${path}/${p.slug}`} className="font-semibold underline-offset-4 hover:underline">
                {p.title}
              </a>
              <span className="text-sm text-muted-foreground">
                {[
                  p.isNew && t.list.isNew,
                  ...[p.difficulty, ...p.tags].map((tag) => t.tags[tag] ?? tag),
                  p.moves && t.list.accepted(p.moves),
                  p.moves && p.aiMoves && t.list.aiPlayer(p.aiMoves),
                  p.byHand && t.list.byHand(p.byHand),
                  p.moves === null && !p.byHand && t.list.tried,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </div>
          </li>
        ))}
      </ul>
      {next && <p className="mt-6 text-sm text-muted-foreground">{t.next(timeUntil(next, lang))}</p>}
      <p className="mt-6 text-sm text-muted-foreground">
        <Rich text={t.list.interviews} className="underline underline-offset-4" />
      </p>
      <p className="mt-2 text-sm text-muted-foreground">
        <Rich text={t.list.study} className="underline underline-offset-4" />
      </p>
      {player && UUID.test(player) && (
        <details className="mt-8 text-xs text-muted-foreground">
          <summary className="cursor-pointer">{t.list.yourGames}</summary>
          <p className="mt-2 [overflow-wrap:anywhere]">
            <Rich text={t.list.playerId(player)} className="underline" />
          </p>
        </details>
      )}
    </main>
  );
}

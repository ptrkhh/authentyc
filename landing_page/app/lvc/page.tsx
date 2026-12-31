import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { Landing } from '@/components/landing/Landing';
import { Leaderboard } from '@/components/lvc/Leaderboard';
import { IndonesianHint, otherLanguage } from '@/components/lvc/Languages';
import { LVC_COPY, LVC_COPY_ID } from '@/lib/copy';
import { pageLang, practiceMetadata } from '@/lib/lvc/metadata';
import { newToday } from '@/lib/lvc/play';
import { inLang, STRINGS } from '@/lib/lvc/strings';
import { CountView } from '@/lib/views';

// The leaderboard is read on every visit, and the build has no database.
export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const lang = await pageLang();
  const { homeTitle, homeDescription } = STRINGS[lang].meta;
  return practiceMetadata(homeTitle, homeDescription, '/lvc', undefined, lang);
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

/** LeetVibeCode's home. middleware.ts serves it at / on LeetVibeCode's host. */
export default async function LeetVibeCodeHome({ searchParams }: Props) {
  const lang = await pageLang();
  // The page opens without the database too, with the button from the copy.
  const today = await newToday(lang).catch((error) => console.error('[lvc] could not read the new problem', error));
  const copy = lang === 'id' ? LVC_COPY_ID : LVC_COPY;
  const cta = { ...copy.hero.cta!, ...(today && { label: STRINGS[lang].playToday(today.title), href: inLang(`/lvc/problems/${today.slug}`, lang) }) };
  const visitor = await headers();
  const other = otherLanguage(visitor, lang, '/lvc', await searchParams);
  const links = [...copy.links, { href: other, label: STRINGS[lang].switchTo, lang: lang === 'en' ? ('id' as const) : ('en' as const) }];
  return (
    <>
      <IndonesianHint visitor={visitor} lang={lang} href={other} className="px-6 pt-4 text-center" />
      <Landing copy={{ ...copy, links, hero: { ...copy.hero, cta } }}>
        <Leaderboard lang={lang} />
        <CountView path="/lvc" searchParams={searchParams} />
      </Landing>
    </>
  );
}

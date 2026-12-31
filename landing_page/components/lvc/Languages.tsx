import { LVC_URL } from '@/lib/constants';
import type { Lang } from '@/lib/copy';
import { inLang, ONLY_ID, STRINGS } from '@/lib/lvc/strings';
import { linkClass } from './Rich';

type Visitor = Pick<Headers, 'get'>;

/** LeetVibeCode's home page is / on its own host. */
export const homePath = (visitor: Visitor, lang: Lang) => (lang === 'en' && visitor.get('host') === new URL(LVC_URL).host ? '/' : inLang('/lvc', lang));

/**
 * The address of this page in the other language; `path` is the English one. It keeps the link's tags, which the sign-up
 * form and lib/views.ts read, and a friend's challenge.
 */
export function otherLanguage(visitor: Visitor, lang: Lang, path: string, query: Record<string, string | string[] | undefined>) {
  const tags = new URLSearchParams(Object.entries(query).flatMap(([key, value]) => [value ?? []].flat().map((v) => [key, v])));
  const other = lang === 'en' ? inLang(path, 'id') : path === '/lvc' ? homePath(visitor, 'en') : path;
  return other + (tags.size ? `?${tags}` : '');
}

/** Not next/link: the page's language is set by the root layout, which next/link leaves as it is. */
export function LangSwitch({ lang, href }: { lang: Lang; href: string }) {
  const other = lang === 'en' ? 'id' : 'en';
  return (
    <a href={href} hrefLang={other} lang={other} className="whitespace-nowrap underline underline-offset-4">
      {STRINGS[lang].switchTo}
    </a>
  );
}

/** One line in Bahasa on an English page, for visitors whose browser asks for Indonesian first ("in" is its old code). */
export function IndonesianHint({ visitor, lang, href, className = '' }: { visitor: Visitor; lang: Lang; href: string; className?: string }) {
  if (lang !== 'en' || !/^\s*i[dn]\b/i.test(visitor.get('accept-language') ?? '')) return null;
  return (
    <p lang="id" className={`text-sm ${className}`}>
      <a href={href} hrefLang="id" className={linkClass}>
        {ONLY_ID.hint}
      </a>
    </p>
  );
}

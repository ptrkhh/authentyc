import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { LVC_URL } from '@/lib/constants';
import type { Lang } from '@/lib/copy';
import { inLang } from './strings';

/** The language of the page being served: middleware.ts serves /lvc/id/... with the pages of /lvc/... and this header. */
export const pageLang = async (): Promise<Lang> => ((await headers()).get('x-lang') === 'id' ? 'id' : 'en');

/** Where a page of LeetVibeCode is in each language, for search engines. `path` is the English one: /lvc is the home page. */
export function addresses(path: string) {
  const en = path === '/lvc' ? LVC_URL : `${LVC_URL}${path}`;
  return { en, id: `${LVC_URL}${inLang(path, 'id')}`, 'x-default': en };
}

/** Title, description and share card for a practice page. `lang` is for a page in both languages; `path` and `image` are the English ones. */
export function practiceMetadata(title: string, description: string, path: string, image = '/lvc/opengraph-image', lang?: Lang): Metadata {
  const url = lang ? addresses(path)[lang] : `${LVC_URL}${path}`;
  // Facebook and others keep a picture by its address, so raise the number when the pictures change.
  const card = { title, description, images: { url: `${inLang(image, lang ?? 'en')}?v=2`, width: 1200, height: 630, alt: title } };
  return {
    title: path === '/lvc' ? title : `${title} | LeetVibeCode`,
    description,
    alternates: { canonical: url, ...(lang && { languages: addresses(path) }) },
    openGraph: { ...card, url, siteName: 'LeetVibeCode', locale: lang === 'id' ? 'id_ID' : 'en_US', type: 'website' },
    twitter: { ...card, card: 'summary_large_image' },
  };
}

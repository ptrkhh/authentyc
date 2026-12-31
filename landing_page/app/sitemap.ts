/**
 * Sitemap
 *
 * Dynamic sitemap generation for SEO.
 */

import { MetadataRoute } from 'next';
import { HIRING_OPEN, LVC_URL, SITE_URL } from '@/lib/constants';
import { addresses } from '@/lib/lvc/metadata';
import { openProblems } from '@/lib/lvc/play';

export const dynamic = 'force-dynamic'; // a problem opens every day

/** A page of LeetVibeCode in both languages; each entry names the other one. */
function both(path: string, entry: Omit<MetadataRoute.Sitemap[number], 'url'>): MetadataRoute.Sitemap {
  const languages = addresses(path);
  return [languages.en, languages.id].map((url) => ({ url, ...entry, alternates: { languages } }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = SITE_URL;

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    // LeetVibeCode's robots.txt is the same file and names this sitemap, so it may list that host too.
    ...['/lvc', '/lvc/problems'].flatMap((path) => both(path, { lastModified: new Date(), changeFrequency: 'weekly', priority: 1 })),
    ...[`${LVC_URL}/ai-coding-interviews`, `${LVC_URL}/practice-coding-with-ai`, `${LVC_URL}/vague-prompt-study`].map((url) => ({
      url,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 1,
    })),
    ...(await openProblems()).flatMap((p) => both(`/lvc/problems/${p.slug}`, { lastModified: p.publish_on })),
    ...(HIRING_OPEN ? ['/developers', '/id'] : []).map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 1,
    })),
    {
      url: `${baseUrl}/privacy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];
}

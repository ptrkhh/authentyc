/**
 * Sitemap
 *
 * Dynamic sitemap generation for SEO.
 */

import { MetadataRoute } from 'next';
import { HIRING_OPEN, LVC_URL, SITE_URL } from '@/lib/constants';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = SITE_URL;

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    // LeetVibeCode's robots.txt is the same file and names this sitemap, so it may list that host too.
    ...[LVC_URL, `${LVC_URL}/lvc/problems`].map((url) => ({
      url,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 1,
    })),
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

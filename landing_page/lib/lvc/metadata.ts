import type { Metadata } from 'next';
import { LVC_URL } from '@/lib/constants';

/** Title, description and share card for a practice page. */
export function practiceMetadata(title: string, description: string, path: string, image = '/lvc/opengraph-image'): Metadata {
  const url = `${LVC_URL}${path}`;
  // Facebook and others keep a picture by its address, so raise the number when the pictures change.
  const card = { title, description, images: `${image}?v=2` };
  return {
    title: `${title} | LeetVibeCode`,
    description,
    alternates: { canonical: url },
    openGraph: { ...card, url, siteName: 'LeetVibeCode', locale: 'en_US', type: 'website' },
    twitter: { ...card, card: 'summary_large_image' },
  };
}

import { ogImage, OG_SIZE } from '@/lib/og';
import { LVC_COPY } from '@/lib/copy';

export const alt = 'LeetVibeCode: this old machine has a secret. Can you find it?';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogImage(LVC_COPY.hero.title, 'LeetVibeCode');
}

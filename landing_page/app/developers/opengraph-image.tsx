import { ogImage, OG_SIZE } from '@/lib/og';
import { DEVELOPER_COPY } from '@/lib/copy';

export const alt = 'Authentyc for developers: show what you add to AI';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogImage(DEVELOPER_COPY.hero.title);
}

import { ogImage, OG_SIZE } from '@/lib/og';
import { EMPLOYER_COPY } from '@/lib/copy';

export const alt = 'Authentyc: Indonesian remote talent with proven skills';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogImage(EMPLOYER_COPY.hero.title);
}

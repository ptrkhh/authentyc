import { ogImage, OG_SIZE } from '@/lib/og';
import { DEVELOPER_COPY_ID } from '@/lib/copy';

export const alt = 'Authentyc: tes kerja untuk developer';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogImage(DEVELOPER_COPY_ID.hero.title);
}

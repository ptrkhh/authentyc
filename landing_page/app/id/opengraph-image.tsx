import { ogImage, OG_SIZE } from '@/lib/og';
import { WORKER_COPY } from '@/lib/copy';

export const alt = 'Authentyc: kerja remote untuk perusahaan luar negeri';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogImage(WORKER_COPY.hero.title);
}

import { machineImage, OG_SIZE } from '@/lib/og';
import { LVC_COPY } from '@/lib/copy';

export const alt = 'LeetVibeCode: can you beat AI alone?';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  // 'game' gives the one-eyed machine, the face of our social accounts.
  return machineImage(LVC_COPY.hero.title, 'Old systems with secret rules. Find them.', 'game');
}

import { machineImage, OG_SIZE } from '@/lib/og';
import { LVC_COPY_ID } from '@/lib/copy';
import { STRINGS } from '@/lib/lvc/strings';

export const alt = STRINGS.id.meta.homeTitle;
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  // Only its first sentence: the whole title needs four lines, which leaves tiny letters.
  return machineImage(LVC_COPY_ID.hero.title.split('.')[0], STRINGS.id.meta.homePicture, 'game');
}

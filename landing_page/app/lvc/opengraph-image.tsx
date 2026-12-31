import { machineImage, OG_SIZE } from '@/lib/og';
import { LVC_COPY } from '@/lib/copy';
import { STRINGS } from '@/lib/lvc/strings';

export const alt = STRINGS.en.meta.homeTitle;
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  // 'game' gives the one-eyed machine, the face of our social accounts.
  return machineImage(LVC_COPY.hero.title, STRINGS.en.meta.homePicture, 'game');
}

import { ogImage, OG_SIZE } from '@/lib/og';

export const alt = 'Authentyc: coding challenges for developers who build with AI';
export const size = OG_SIZE;
export const contentType = 'image/png';

export default function Image() {
  return ogImage('AI can write code. We test what developers add to it.');
}

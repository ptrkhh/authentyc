import type { Metadata } from 'next';
import { Landing } from '@/components/landing/Landing';
import { EMPLOYER_COPY } from '@/lib/copy';

// Title and description come from the root layout.
export const metadata: Metadata = {
  alternates: { canonical: '/', languages: { en: '/', id: '/id', 'x-default': '/' } },
};

export default function Home() {
  return <Landing copy={EMPLOYER_COPY} />;
}

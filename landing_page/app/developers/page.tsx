import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Landing } from '@/components/landing/Landing';
import { HIRING_OPEN, LVC_URL } from '@/lib/constants';
import { DEVELOPER_COPY } from '@/lib/copy';

const title = 'Authentyc for developers: show what you add to AI, get hired remotely';
const description =
  'Take one 45-minute task with any AI tools. Hidden tests score your code, and remote employers can see your score, your code and a short voice note. Free for developers.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/developers', languages: { en: '/developers', id: '/id', 'x-default': '/developers' } },
  openGraph: { title, description, url: '/developers', siteName: 'Authentyc', locale: 'en_US', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
};

export default function DeveloperHome() {
  if (!HIRING_OPEN) redirect(LVC_URL);
  return <Landing copy={DEVELOPER_COPY} />;
}

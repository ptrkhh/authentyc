import type { Metadata } from 'next';
import { Landing } from '@/components/landing/Landing';
import { DEVELOPER_COPY_ID } from '@/lib/copy';

const title = 'Authentyc: tes kerja untuk developer, dapat kerja remote';
const description =
  'Kerjakan satu tugas 45 menit dengan AI apa pun. Tes tersembunyi menilai kodemu, lalu perusahaan yang mencari developer remote bisa menghubungimu lewat Authentyc. Gratis untuk developer.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/id', languages: { en: '/developers', id: '/id', 'x-default': '/developers' } },
  openGraph: { title, description, url: '/id', siteName: 'Authentyc', locale: 'id_ID', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
};

export default function DeveloperHomeId() {
  return <Landing copy={DEVELOPER_COPY_ID} />;
}

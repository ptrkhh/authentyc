import type { Metadata } from 'next';
import { Landing } from '@/components/landing/Landing';
import { WORKER_COPY } from '@/lib/copy';

const title = 'Authentyc: kerja remote untuk perusahaan luar negeri, gratis untuk pekerja';
const description =
  'Kerjakan tes kerja sekali, dapatkan profil terverifikasi, dan dihubungi perusahaan di Singapura, Australia, dan Amerika. Kamu tetap bekerja dari Indonesia.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/id', languages: { en: '/', id: '/id', 'x-default': '/' } },
  openGraph: { title, description, url: '/id', siteName: 'Authentyc', locale: 'id_ID', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
};

export default function WorkerHome() {
  return <Landing copy={WORKER_COPY} />;
}

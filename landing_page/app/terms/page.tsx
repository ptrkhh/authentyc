import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Use · Ketentuan Penggunaan | Authentyc',
  description: 'The terms for using authentyc.ai and the Authentyc early-access list.',
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use · Ketentuan Penggunaan"
      en={{
        language: 'English',
        updated: 'Last updated 5 December 2026',
        sections: [
          {
            heading: 'About these terms',
            body: [
              'These terms apply to authentyc.ai and the Authentyc early-access list. Authentyc is run by its founder, an individual based in Indonesia. By using the site or joining the list, you agree to these terms and to our privacy policy.',
            ],
          },
          {
            heading: 'The early-access list',
            body: ['Joining is free and creates no obligation for you or for us. We may invite people in stages, change our plans or close the list.'],
          },
          {
            heading: 'No guarantee of work or hires',
            body: [
              'We do not promise that workers will get work or that employers will find someone to hire. We do not employ workers, and we are not a party to any agreement between an employer and a worker.',
            ],
          },
          {
            heading: 'Workers never pay',
            body: [
              'Authentyc never charges workers and only lists remote work done from Indonesia. Anyone who asks a worker for money in our name is not us. Please report them to hello@authentyc.ai.',
            ],
          },
          {
            heading: 'Your conduct',
            body: ['Sign up only with your own email address and give accurate information. Do not use bots or try to disrupt the site.'],
          },
          {
            heading: 'Paid plans',
            body: ['Paid access for employers will have its own price, terms and refund policy, shown to you before you pay.'],
          },
          {
            heading: 'Liability',
            body: [
              'The site and the list are provided as they are. To the extent the law allows, we are not liable for indirect or consequential losses, and our total liability to you is limited to the amount you paid us in the 12 months before the claim.',
            ],
          },
          {
            heading: 'Governing law',
            body: [
              'Indonesian law governs these terms. Nothing in them limits any rights you have under the consumer protection laws of the country where you live.',
            ],
          },
          {
            heading: 'Changes and contact',
            body: ['We may update these terms and will change the date above when we do. Questions: hello@authentyc.ai.'],
          },
        ],
      }}
      id={{
        language: 'Bahasa Indonesia',
        updated: 'Terakhir diperbarui 5 Desember 2026',
        sections: [
          {
            heading: 'Tentang ketentuan ini',
            body: [
              'Ketentuan ini berlaku untuk authentyc.ai dan daftar tunggu Authentyc. Authentyc dijalankan oleh pendirinya, seorang individu yang berdomisili di Indonesia. Dengan menggunakan situs ini atau mendaftar, kamu menyetujui ketentuan ini dan kebijakan privasi kami.',
            ],
          },
          {
            heading: 'Daftar tunggu',
            body: [
              'Mendaftar itu gratis dan tidak menimbulkan kewajiban apa pun bagimu maupun bagi kami. Kami bisa mengundang pendaftar secara bertahap, mengubah rencana, atau menutup daftar ini.',
            ],
          },
          {
            heading: 'Tidak ada jaminan kerja',
            body: [
              'Kami tidak menjanjikan bahwa pekerja akan mendapat pekerjaan atau bahwa perusahaan akan menemukan pekerja. Kami tidak mempekerjakan pekerja dan bukan pihak dalam perjanjian apa pun antara perusahaan dan pekerja.',
            ],
          },
          {
            heading: 'Pekerja tidak pernah membayar',
            body: [
              'Authentyc tidak pernah memungut biaya dari pekerja dan hanya menampilkan pekerjaan remote yang dikerjakan dari Indonesia. Siapa pun yang meminta uang kepada pekerja atas nama kami bukanlah kami. Laporkan ke hello@authentyc.ai.',
            ],
          },
          {
            heading: 'Perilaku pengguna',
            body: ['Daftar hanya dengan alamat emailmu sendiri dan berikan informasi yang benar. Jangan menggunakan bot atau mencoba mengganggu situs ini.'],
          },
          {
            heading: 'Layanan berbayar',
            body: [
              'Akses berbayar untuk perusahaan akan memiliki harga, ketentuan, dan kebijakan pengembalian dana sendiri, yang ditampilkan sebelum pembayaran.',
            ],
          },
          {
            heading: 'Tanggung jawab',
            body: [
              'Situs dan daftar tunggu ini disediakan apa adanya. Sejauh diizinkan hukum, kami tidak bertanggung jawab atas kerugian tidak langsung, dan total tanggung jawab kami kepadamu terbatas pada jumlah yang kamu bayarkan kepada kami dalam 12 bulan sebelum klaim.',
            ],
          },
          {
            heading: 'Hukum yang berlaku',
            body: [
              'Ketentuan ini tunduk pada hukum Republik Indonesia. Tidak ada bagian dari ketentuan ini yang membatasi hakmu berdasarkan hukum perlindungan konsumen di negara tempat kamu tinggal.',
            ],
          },
          {
            heading: 'Perubahan dan kontak',
            body: ['Kami bisa memperbarui ketentuan ini dan akan mengubah tanggal di atas jika melakukannya. Pertanyaan: hello@authentyc.ai.'],
          },
        ],
      }}
    />
  );
}

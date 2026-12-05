import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Privacy Policy · Kebijakan Privasi | Authentyc',
  description: 'How Authentyc collects, uses and protects your personal data.',
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy · Kebijakan Privasi"
      en={{
        language: 'English',
        updated: 'Last updated 5 December 2026',
        sections: [
          {
            heading: 'Who we are',
            body: [
              'Authentyc (authentyc.ai) is run by its founder, an individual based in Indonesia, who decides how your data is used. Contact: hello@authentyc.ai.',
            ],
          },
          {
            heading: 'What we collect',
            body: [
              'When you join the early-access list: your email address, whether you are an employer or a worker, the role you chose, for employers the country where the business is based, and the date and version of this policy you agreed to.',
              'Automatically: the page that sent you to us, campaign tags in the link you followed, your browser type and your IP address. We use the IP address only to stop abuse of the sign-up form, and delete it after 7 days.',
              "Analytics: PostHog records the pages you visit and what you click, using a cookie and your browser's local storage.",
            ],
          },
          {
            heading: 'Why we use it',
            body: [
              'To send you early-access updates and, if you are a worker, an invitation to take a work test; to stop abuse; and to measure how many people are interested.',
              'We process your data with your consent, which you give by ticking the box on the sign-up form. We do not sell your data and do not use it to make automated decisions about you.',
            ],
          },
          {
            heading: 'Who receives it',
            body: [
              'Only the companies that run the service for us: Supabase (database, hosted in Singapore), Vercel (website hosting), Resend (email delivery) and PostHog (analytics). Some of them process data in the United States or other countries outside Indonesia.',
              "Employers cannot see anything about workers at this stage. Before we show a worker's profile or test results to any employer, we will ask that worker for separate consent.",
            ],
          },
          {
            heading: 'How long we keep it',
            body: ['Until you ask us to delete it or we close the list. If Authentyc shuts down, we delete the list within 30 days.'],
          },
          {
            heading: 'Your rights',
            body: [
              'You can ask to see, correct or delete your data, or withdraw your consent, at any time. Reply "remove" to any of our emails, or write to hello@authentyc.ai. We act on requests within 72 hours.',
              'You can also complain to the data protection authority where you live.',
            ],
          },
          {
            heading: 'Age',
            body: ['Authentyc is for people aged 18 and over. If we learn that someone younger has signed up, we delete their data.'],
          },
          {
            heading: 'Security',
            body: [
              'Only the founder can access the database, and every connection to the site uses HTTPS. If a data breach affects you, we will tell you and the authorities as the law requires.',
            ],
          },
          {
            heading: 'Earlier sign-ups',
            body: [
              'Before 5 December 2026 this site offered a different product. If you signed up then, you are not on the new list unless you sign up again, and you can ask us to delete your old sign-up at any time. The conversation analyses that product stored have been deleted.',
            ],
          },
          {
            heading: 'Changes',
            body: [
              'When we change this policy, we update the date above. We will email you before any change to how we use your data takes effect.',
            ],
          },
        ],
      }}
      id={{
        language: 'Bahasa Indonesia',
        updated: 'Terakhir diperbarui 5 Desember 2026',
        sections: [
          {
            heading: 'Siapa kami',
            body: [
              'Authentyc (authentyc.ai) dijalankan oleh pendirinya, seorang individu yang berdomisili di Indonesia, yang menentukan bagaimana datamu digunakan. Kontak: hello@authentyc.ai.',
            ],
          },
          {
            heading: 'Data yang kami kumpulkan',
            body: [
              'Saat kamu mendaftar: alamat email, apakah kamu perusahaan atau pekerja, bidang kerja yang kamu pilih, negara tempat usaha berada (khusus perusahaan), serta tanggal dan versi kebijakan ini yang kamu setujui.',
              'Secara otomatis: halaman yang mengarahkanmu ke situs kami, tag kampanye pada tautan yang kamu buka, jenis browser, dan alamat IP. Alamat IP hanya kami gunakan untuk mencegah penyalahgunaan formulir pendaftaran, dan kami hapus setelah 7 hari.',
              'Analitik: PostHog mencatat halaman yang kamu kunjungi dan apa yang kamu klik, menggunakan cookie dan penyimpanan lokal browser.',
            ],
          },
          {
            heading: 'Untuk apa kami menggunakannya',
            body: [
              'Untuk mengirim kabar terbaru tentang Authentyc dan, jika kamu pekerja, undangan mengerjakan tes kerja; untuk mencegah penyalahgunaan; dan untuk mengukur berapa banyak orang yang berminat.',
              'Kami memproses datamu berdasarkan persetujuanmu, yang kamu berikan dengan mencentang kotak di formulir pendaftaran. Kami tidak menjual datamu dan tidak menggunakannya untuk membuat keputusan otomatis tentang dirimu.',
            ],
          },
          {
            heading: 'Siapa yang menerima datamu',
            body: [
              'Hanya perusahaan yang menjalankan layanan ini untuk kami: Supabase (database, di Singapura), Vercel (hosting situs), Resend (pengiriman email), dan PostHog (analitik). Sebagian di antaranya memproses data di Amerika Serikat atau negara lain di luar Indonesia.',
              'Pada tahap ini perusahaan tidak bisa melihat data pekerja sama sekali. Sebelum kami menampilkan profil atau hasil tes seorang pekerja kepada perusahaan, kami akan meminta persetujuan terpisah dari pekerja tersebut.',
            ],
          },
          {
            heading: 'Berapa lama kami menyimpannya',
            body: [
              'Sampai kamu meminta kami menghapusnya atau kami menutup daftar ini. Jika Authentyc berhenti beroperasi, kami menghapus daftar ini dalam 30 hari.',
            ],
          },
          {
            heading: 'Hak-hakmu',
            body: [
              'Kamu bisa meminta untuk melihat, memperbaiki, atau menghapus datamu, atau menarik persetujuanmu, kapan saja. Balas email kami dengan kata "hapus", atau kirim email ke hello@authentyc.ai. Kami menindaklanjuti permintaan dalam 3 × 24 jam.',
              'Kamu juga bisa mengajukan pengaduan kepada otoritas pelindungan data pribadi.',
            ],
          },
          {
            heading: 'Usia',
            body: ['Authentyc hanya untuk orang berusia 18 tahun ke atas. Jika kami mengetahui ada pendaftar yang lebih muda, kami menghapus datanya.'],
          },
          {
            heading: 'Keamanan',
            body: [
              'Hanya pendiri yang dapat mengakses database, dan setiap koneksi ke situs ini menggunakan HTTPS. Jika terjadi kebocoran data yang memengaruhimu, kami akan memberi tahu kamu dan pihak berwenang sesuai ketentuan hukum.',
            ],
          },
          {
            heading: 'Pendaftar sebelumnya',
            body: [
              'Sebelum 5 Desember 2026 situs ini menawarkan produk yang berbeda. Jika kamu mendaftar saat itu, kamu tidak masuk daftar baru kecuali mendaftar lagi, dan kamu bisa meminta kami menghapus pendaftaran lamamu kapan saja. Hasil analisis percakapan yang disimpan produk tersebut sudah dihapus.',
            ],
          },
          {
            heading: 'Perubahan',
            body: [
              'Jika kebijakan ini berubah, kami memperbarui tanggal di atas. Kami akan mengirim email kepadamu sebelum perubahan cara kami menggunakan datamu mulai berlaku.',
            ],
          },
        ],
      }}
    />
  );
}

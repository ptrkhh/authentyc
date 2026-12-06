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
        updated: 'Last updated 6 December 2026',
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
              'If you take the work test: your answer or code, a voice recording, and the name, experience, availability and expected pay you enter. For coding tasks, also how many automatic tests your code passed.',
              'Automatically: the page that sent you to us, campaign tags in the link you followed, your browser type and your IP address. Our sign-up form stores your IP address to stop abuse and deletes it after 7 days. Our website host and PostHog also receive your IP address when your browser connects to them.',
              "Analytics: PostHog records the pages you visit and what you click, using a cookie and your browser's local storage.",
            ],
          },
          {
            heading: 'Why we use it',
            body: [
              'To send you early-access updates and, if you are a worker, an invitation to take a work test; to stop abuse; and to measure how many people are interested.',
              'We process your sign-up and work-test data with your consent, which you give by ticking the box on the sign-up form and, for the work test, the box on the test form. We process IP addresses and visit analytics on the basis of our legitimate interest in stopping abuse and understanding how the site is used. We do not sell your data and do not use it to make automated decisions about you. The only automatic assessment is the check that counts how many tests your code passes.',
            ],
          },
          {
            heading: 'Who receives it',
            body: [
              'Only the companies that run the service for us: Supabase (database and file storage, Singapore), our website host (currently Vercel), Resend (email delivery), Lark (our hello@authentyc.ai mailbox) and PostHog (analytics, United States). They process data in Singapore, the United States and other countries outside Indonesia. When you join the list or submit a work test, you consent to that transfer.',
              'Employers cannot see anything about workers yet. When you submit a work test, you agree that employers who sign up with Authentyc may see your name, experience, availability, expected pay, answer, voice recording and test result. These employers are businesses outside Indonesia, mainly in Singapore, Australia and the United States. Your email address is not included, and you can withdraw this consent at any time. Work-test answers and recordings are stored privately with Supabase in Singapore.',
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
              'Before 5 December 2026 this site offered a different product. We have deleted the sign-ups and conversation analyses from that product.',
            ],
          },
          {
            heading: 'Changes',
            body: [
              'When we change this policy, we update the date above. We will email you before any change to how we use your data takes effect.',
            ],
          },
          {
            heading: 'Language',
            body: ['For users in Indonesia the Bahasa Indonesia text prevails; elsewhere the English text prevails.'],
          },
        ],
      }}
      id={{
        language: 'Bahasa Indonesia',
        updated: 'Terakhir diperbarui 6 Desember 2026',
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
              'Jika kamu mengerjakan tes kerja: jawaban atau kode, rekaman suara, serta nama, pengalaman, ketersediaan, dan gaji harapan yang kamu isi. Untuk tugas coding, juga jumlah tes otomatis yang berhasil dilewati kodemu.',
              'Secara otomatis: halaman yang mengarahkanmu ke situs kami, tag kampanye pada tautan yang kamu buka, jenis browser, dan alamat IP. Formulir pendaftaran kami menyimpan alamat IP untuk mencegah penyalahgunaan dan menghapusnya setelah 7 hari. Penyedia hosting situs kami dan PostHog juga menerima alamat IP-mu saat browser-mu terhubung ke mereka.',
              'Analitik: PostHog mencatat halaman yang kamu kunjungi dan apa yang kamu klik, menggunakan cookie dan penyimpanan lokal browser.',
            ],
          },
          {
            heading: 'Untuk apa kami menggunakannya',
            body: [
              'Untuk mengirim kabar terbaru tentang Authentyc dan, jika kamu pekerja, undangan mengerjakan tes kerja; untuk mencegah penyalahgunaan; dan untuk mengukur berapa banyak orang yang berminat.',
              'Kami memproses data pendaftaran dan tes kerjamu berdasarkan persetujuanmu, yang kamu berikan dengan mencentang kotak di formulir pendaftaran dan, untuk tes kerja, kotak di formulir tes. Alamat IP dan analitik kunjungan kami proses berdasarkan kepentingan sah kami untuk mencegah penyalahgunaan dan memahami cara situs ini digunakan. Kami tidak menjual datamu dan tidak menggunakannya untuk membuat keputusan otomatis tentang dirimu. Satu-satunya penilaian otomatis adalah pengecekan yang menghitung berapa banyak tes yang berhasil dilewati kodemu.',
            ],
          },
          {
            heading: 'Siapa yang menerima datamu',
            body: [
              'Hanya perusahaan yang menjalankan layanan ini untuk kami: Supabase (database dan penyimpanan file, Singapura), penyedia hosting situs kami (saat ini Vercel), Resend (pengiriman email), Lark (kotak surat hello@authentyc.ai), dan PostHog (analitik, Amerika Serikat). Mereka memproses data di Singapura, Amerika Serikat, dan negara lain di luar Indonesia. Saat mendaftar atau mengirim tes kerja, kamu menyetujui transfer tersebut.',
              'Saat ini perusahaan belum bisa melihat data pekerja. Saat mengirim tes kerja, kamu menyetujui bahwa perusahaan yang terdaftar di Authentyc boleh melihat nama, pengalaman, ketersediaan, gaji harapan, jawaban, rekaman suara, dan hasil tesmu. Perusahaan tersebut adalah usaha di luar Indonesia, terutama di Singapura, Australia, dan Amerika Serikat. Alamat emailmu tidak termasuk, dan kamu bisa menarik persetujuan ini kapan saja. Jawaban dan rekaman tes kerja disimpan secara privat di Supabase (Singapura).',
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
              'Sebelum 5 Desember 2026 situs ini menawarkan produk yang berbeda. Pendaftaran dan hasil analisis percakapan dari produk tersebut sudah kami hapus.',
            ],
          },
          {
            heading: 'Perubahan',
            body: [
              'Jika kebijakan ini berubah, kami memperbarui tanggal di atas. Kami akan mengirim email kepadamu sebelum perubahan cara kami menggunakan datamu mulai berlaku.',
            ],
          },
          {
            heading: 'Bahasa',
            body: ['Bagi pengguna di Indonesia, teks Bahasa Indonesia yang berlaku; di luar Indonesia, teks bahasa Inggris yang berlaku.'],
          },
        ],
      }}
    />
  );
}

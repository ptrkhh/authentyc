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
        updated: 'Last updated 7 December 2026',
        sections: [
          {
            heading: 'Who we are',
            body: [
              'Authentyc (authentyc.ai) is run by its founder, an individual based in Indonesia, who decides how your data is used. Contact: hello@authentyc.ai.',
              'Authentyc is not offered in the European Union, the European Economic Area or the United Kingdom. Please do not sign up if you live there or, for employers, if your business is based there.',
            ],
          },
          {
            heading: 'What we collect',
            body: [
              'When you sign up: your email address, whether you are an employer or a developer, the country where you live (for employers, where the business is based), the language of the page you used, and the date and version of this policy you agreed to.',
              'If you take the work test: every input you run against the task’s old code and what it returned, every piece of code you submit, how many hidden tests each submission passed, your score, and when you started and finished. When you finish: a voice recording, and the name, experience, availability and expected pay you enter, plus your GitHub profile address if you give it.',
              'Automatically: the page that sent you to us, campaign tags in the link you followed, and your IP address. The sign-up form and the work test store your IP address to stop abuse and delete it after 7 days. Our website host and PostHog also receive your IP address and browser details when your browser connects to them.',
              'Analytics: PostHog records the pages you visit and what you click, using a cookie and your browser’s local storage. Work-test pages send nothing to PostHog.',
            ],
          },
          {
            heading: 'Why we use it',
            body: [
              'To send you your work-test link and updates about Authentyc; to score your work test; to show your profile to employers once you agree; to stop abuse; to measure interest; and to improve the test, for example by finding parts of it that are too easy or too hard.',
              'We process your sign-up and work-test data with your consent, which you give by ticking the box on the sign-up form and, when you finish the test, the box on the profile form. We process IP addresses and visit analytics on the basis of our legitimate interest in stopping abuse and understanding how the site is used. We do not sell your data.',
              'Your score is calculated automatically: hidden tests check whether your code returns the expected results, and the score reflects which tests pass and how many times you submitted. No AI judges you, and we never infer your personality. Employers see your score and decide for themselves whom to contact. You can ask us to check your score by hand.',
            ],
          },
          {
            heading: 'Who receives it',
            body: [
              'The companies that run the service for us: Supabase (database and file storage, Singapore), our website host (currently Vercel), Resend (email delivery), Lark (our hello@authentyc.ai mailbox), PostHog (analytics, United States), and Anthropic and Composio (AI and integration tools we use to operate Authentyc, United States). They process data in Singapore, the United States and other countries outside Indonesia. When you sign up, you consent to that transfer.',
              'Employers cannot see anything about developers yet; the first employers get access in January 2027. To finish the work test, you agree that employers who sign up with Authentyc may see your profile: your name, country, experience, availability, expected pay, GitHub profile if you gave it, score, submitted code, the runs you made, and your voice recording. These employers may be based anywhere except the EU, the EEA and the UK. Your email address is not shown to them. You can withdraw this consent at any time, and we then hide your profile.',
              'Work-test code, runs and recordings are stored privately with Supabase in Singapore.',
            ],
          },
          {
            heading: 'How long we keep it',
            body: [
              'Until you ask us to delete it. IP addresses are deleted after 7 days. If Authentyc shuts down, we delete everything within 30 days.',
            ],
          },
          {
            heading: 'Your rights',
            body: [
              'You can ask to see, correct or delete your data, or withdraw your consent, at any time. Reply "delete" to any of our emails, or write to hello@authentyc.ai. We act on requests within 72 hours.',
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
              'Only the founder can access the database, and every connection to the site uses HTTPS. Your work-test link works like a password, so do not share it. If a data breach affects you, we will tell you and the authorities as the law requires.',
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
        updated: 'Terakhir diperbarui 7 Desember 2026',
        sections: [
          {
            heading: 'Siapa kami',
            body: [
              'Authentyc (authentyc.ai) dijalankan oleh pendirinya, seorang individu yang berdomisili di Indonesia, yang menentukan bagaimana datamu digunakan. Kontak: hello@authentyc.ai.',
              'Authentyc tidak tersedia di Uni Eropa, Kawasan Ekonomi Eropa (EEA), dan Inggris. Jangan mendaftar jika kamu tinggal di sana atau, bagi perusahaan, jika usahamu berada di sana.',
            ],
          },
          {
            heading: 'Data yang kami kumpulkan',
            body: [
              'Saat kamu mendaftar: alamat email, apakah kamu perusahaan atau developer, negara tempat tinggalmu (bagi perusahaan, negara tempat usaha berada), bahasa halaman yang kamu gunakan, serta tanggal dan versi kebijakan ini yang kamu setujui.',
              'Jika kamu mengerjakan tes kerja: setiap input yang kamu jalankan pada kode lama dalam tugas beserta hasilnya, setiap kode yang kamu kirim, jumlah tes tersembunyi yang dilewati setiap kiriman, skormu, serta waktu kamu mulai dan selesai. Saat selesai: rekaman suara, serta nama, pengalaman, ketersediaan, dan gaji harapan yang kamu isi, ditambah alamat profil GitHub jika kamu memberikannya.',
              'Secara otomatis: halaman yang mengarahkanmu ke situs kami, tag kampanye pada tautan yang kamu buka, dan alamat IP. Formulir pendaftaran dan tes kerja menyimpan alamat IP untuk mencegah penyalahgunaan dan menghapusnya setelah 7 hari. Penyedia hosting situs kami dan PostHog juga menerima alamat IP dan informasi browser-mu saat browser-mu terhubung ke mereka.',
              'Analitik: PostHog mencatat halaman yang kamu kunjungi dan apa yang kamu klik, menggunakan cookie dan penyimpanan lokal browser. Halaman tes kerja tidak mengirim apa pun ke PostHog.',
            ],
          },
          {
            heading: 'Untuk apa kami menggunakannya',
            body: [
              'Untuk mengirim link tes kerja dan kabar terbaru tentang Authentyc; untuk menilai tes kerjamu; untuk menampilkan profilmu kepada perusahaan setelah kamu setuju; untuk mencegah penyalahgunaan; untuk mengukur minat; dan untuk memperbaiki tes, misalnya dengan menemukan bagian yang terlalu mudah atau terlalu sulit.',
              'Kami memproses data pendaftaran dan tes kerjamu berdasarkan persetujuanmu, yang kamu berikan dengan mencentang kotak di formulir pendaftaran dan, saat menyelesaikan tes, kotak di formulir profil. Alamat IP dan analitik kunjungan kami proses berdasarkan kepentingan sah kami untuk mencegah penyalahgunaan dan memahami cara situs ini digunakan. Kami tidak menjual datamu.',
              'Skormu dihitung secara otomatis: tes tersembunyi memeriksa apakah kodemu memberikan hasil yang diharapkan, dan skor mencerminkan tes mana yang lulus dan berapa kali kamu mengirim kode. Tidak ada AI yang menilai dirimu, dan kami tidak pernah menebak kepribadianmu. Perusahaan melihat skormu dan memutuskan sendiri siapa yang ingin mereka hubungi. Kamu bisa meminta kami memeriksa skormu secara manual.',
            ],
          },
          {
            heading: 'Siapa yang menerima datamu',
            body: [
              'Perusahaan yang menjalankan layanan ini untuk kami: Supabase (database dan penyimpanan file, Singapura), penyedia hosting situs kami (saat ini Vercel), Resend (pengiriman email), Lark (kotak surat hello@authentyc.ai), PostHog (analitik, Amerika Serikat), serta Anthropic dan Composio (alat AI dan integrasi yang kami gunakan untuk menjalankan Authentyc, Amerika Serikat). Mereka memproses data di Singapura, Amerika Serikat, dan negara lain di luar Indonesia. Saat mendaftar, kamu menyetujui transfer tersebut.',
              'Saat ini perusahaan belum bisa melihat data developer; perusahaan pertama mendapat akses pada Januari 2027. Untuk menyelesaikan tes kerja, kamu menyetujui bahwa perusahaan yang terdaftar di Authentyc boleh melihat profilmu: nama, negara, pengalaman, ketersediaan, gaji harapan, profil GitHub jika kamu memberikannya, skor, kode yang kamu kirim, run yang kamu jalankan, dan rekaman suaramu. Perusahaan tersebut bisa berada di mana saja kecuali Uni Eropa, EEA, dan Inggris. Alamat emailmu tidak ditampilkan kepada mereka. Kamu bisa menarik persetujuan ini kapan saja, dan kami lalu menyembunyikan profilmu.',
              'Kode, run, dan rekaman tes kerja disimpan secara privat di Supabase (Singapura).',
            ],
          },
          {
            heading: 'Berapa lama kami menyimpannya',
            body: [
              'Sampai kamu meminta kami menghapusnya. Alamat IP dihapus setelah 7 hari. Jika Authentyc berhenti beroperasi, kami menghapus semuanya dalam 30 hari.',
            ],
          },
          {
            heading: 'Hak-hakmu',
            body: [
              'Kamu bisa meminta untuk melihat, memperbaiki, atau menghapus datamu, atau menarik persetujuanmu, kapan saja. Balas email kami dengan kata "hapus", atau kirim email ke hello@authentyc.ai. Kami menindaklanjuti permintaan dalam 3 × 24 jam.',
              'Kamu juga bisa mengajukan pengaduan kepada otoritas pelindungan data pribadi di negaramu.',
            ],
          },
          {
            heading: 'Usia',
            body: ['Authentyc hanya untuk orang berusia 18 tahun ke atas. Jika kami mengetahui ada pendaftar yang lebih muda, kami menghapus datanya.'],
          },
          {
            heading: 'Keamanan',
            body: [
              'Hanya pendiri yang dapat mengakses database, dan setiap koneksi ke situs ini menggunakan HTTPS. Link tes kerjamu berfungsi seperti kata sandi, jadi jangan dibagikan. Jika terjadi kebocoran data yang memengaruhimu, kami akan memberi tahu kamu dan pihak berwenang sesuai ketentuan hukum.',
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

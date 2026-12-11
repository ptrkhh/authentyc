import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Privacy Policy · Kebijakan Privasi | Authentyc',
  description: 'How Authentyc and LeetVibeCode collect, use and protect your personal data.',
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy · Kebijakan Privasi"
      en={{
        language: 'English',
        updated: 'Last updated 11 December 2026',
        sections: [
          {
            heading: 'Who we are',
            body: [
              'Authentyc (authentyc.ai) is run by its founder, an individual based in Indonesia, who decides how your data is used. Authentyc also runs LeetVibeCode (leetvibecode.authentyc.ai), a coding-challenge site for developers. This policy covers both sites. Contact: hello@authentyc.ai.',
              'Authentyc and LeetVibeCode are not offered in the European Union, the European Economic Area or the United Kingdom. Please do not sign up if you live there or, for employers, if your business is based there.',
            ],
          },
          {
            heading: 'What we collect',
            body: [
              'When you sign up: your email address, whether you are an employer or a developer, the country where you live (for employers, where the business is based), the site and the language of the page you used, and the date and version of this policy you agreed to.',
              'If you take the challenge (on Authentyc it is called the work test): every input you run against the task’s old code and what it returned, every piece of code you submit, how many hidden tests each submission passed, your score, and when you started and finished.',
              'After you finish, only if you choose: a nickname for the leaderboard; and, if you switch on open to work, a voice recording and the name, experience, availability and expected pay you enter, plus your GitHub profile address if you give it.',
              'Automatically: the page that sent you to us, campaign tags in the link you followed, and your IP address. The sign-up form and the challenge store your IP address to stop abuse and delete it after 7 days. Our website host and PostHog also receive your IP address and browser details when your browser connects to them.',
              'Analytics: PostHog records the pages you visit and what you click, using a cookie and your browser’s local storage. Challenge pages send nothing to PostHog.',
            ],
          },
          {
            heading: 'Why we use it',
            body: [
              'To send you your challenge link and updates about Authentyc or LeetVibeCode; to score your challenge; to show your nickname and score on the leaderboard if you choose a nickname; to show your profile to employers if you switch on open to work; to stop abuse; to measure interest; and to improve the challenges, for example by finding parts that are too easy or too hard.',
              'We process your sign-up and challenge data with your consent, which you give by ticking the box on the sign-up form. The leaderboard and open to work each need a separate choice of yours after you finish: choosing a nickname, and ticking the box on the open-to-work form. We process IP addresses and visit analytics on the basis of our legitimate interest in stopping abuse and understanding how the sites are used. We do not sell your data.',
              'Your score is calculated automatically: hidden tests check whether your code returns the expected results, and the score reflects which tests pass and how many times you submitted. No AI judges you, and we never infer your personality. If you are open to work, employers see your score and decide for themselves whom to contact. You can ask us to check your score by hand.',
            ],
          },
          {
            heading: 'Who receives it',
            body: [
              'The companies that run the service for us: Supabase (database and file storage, Singapore), our website host (currently Vercel), Resend (email delivery), Lark (our hello@authentyc.ai mailbox), PostHog (analytics, United States), and Anthropic and Composio (AI and integration tools we use to operate Authentyc, United States). They process data in Singapore, the United States and other countries outside Indonesia. When you sign up, you consent to that transfer.',
              'The leaderboard: if you choose a nickname, anyone can see it on the public LeetVibeCode leaderboard, with your score and the date you finished. Nothing else about you appears there. Choose a nickname that does not identify you if you want to stay anonymous. You can take yourself off the leaderboard at any time on your challenge page.',
              'Open to work: employers cannot see anything about developers yet; the first employers get access in January 2027. If you switch on open to work, you agree that employers who sign up with Authentyc may see your profile: your name, country, experience, availability, expected pay, GitHub profile if you gave it, score, submitted code, the runs you made, and your voice recording. These employers may be based anywhere except the EU, the EEA and the UK. Your email address is not shown to them. You can switch open to work off at any time by writing to hello@authentyc.ai, and we then hide your profile.',
              'Challenge code, runs and recordings are stored privately with Supabase in Singapore.',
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
            body: ['Authentyc and LeetVibeCode are for people aged 18 and over. If we learn that someone younger has signed up, we delete their data.'],
          },
          {
            heading: 'Security',
            body: [
              'Only the founder, and the tools listed above acting on the founder’s instructions, can access the database, and every connection to the sites uses HTTPS. Your challenge link works like a password, so do not share it. If a data breach affects you, we will tell you and the authorities as the law requires.',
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
        updated: 'Terakhir diperbarui 11 Desember 2026',
        sections: [
          {
            heading: 'Siapa kami',
            body: [
              'Authentyc (authentyc.ai) dijalankan oleh pendirinya, seorang individu yang berdomisili di Indonesia, yang menentukan bagaimana datamu digunakan. Authentyc juga menjalankan LeetVibeCode (leetvibecode.authentyc.ai), situs tantangan coding untuk developer. Kebijakan ini mencakup kedua situs tersebut. Kontak: hello@authentyc.ai.',
              'Authentyc dan LeetVibeCode tidak tersedia di Uni Eropa, Kawasan Ekonomi Eropa (EEA), dan Inggris. Jangan mendaftar jika kamu tinggal di sana atau, bagi perusahaan, jika usahamu berada di sana.',
            ],
          },
          {
            heading: 'Data yang kami kumpulkan',
            body: [
              'Saat kamu mendaftar: alamat email, apakah kamu perusahaan atau developer, negara tempat tinggalmu (bagi perusahaan, negara tempat usaha berada), situs dan bahasa halaman yang kamu gunakan, serta tanggal dan versi kebijakan ini yang kamu setujui.',
              'Jika kamu mengerjakan tantangan (di Authentyc disebut tes kerja): setiap input yang kamu jalankan pada kode lama dalam tugas beserta hasilnya, setiap kode yang kamu kirim, jumlah tes tersembunyi yang dilewati setiap kiriman, skormu, serta waktu kamu mulai dan selesai.',
              'Setelah selesai, hanya jika kamu memilih: nama panggilan untuk papan peringkat; dan, jika kamu mengaktifkan "open to work", rekaman suara serta nama, pengalaman, ketersediaan, dan gaji harapan yang kamu isi, ditambah alamat profil GitHub jika kamu memberikannya.',
              'Secara otomatis: halaman yang mengarahkanmu ke situs kami, tag kampanye pada tautan yang kamu buka, dan alamat IP. Formulir pendaftaran dan halaman tantangan menyimpan alamat IP untuk mencegah penyalahgunaan dan menghapusnya setelah 7 hari. Penyedia hosting situs kami dan PostHog juga menerima alamat IP dan informasi browser-mu saat browser-mu terhubung ke mereka.',
              'Analitik: PostHog mencatat halaman yang kamu kunjungi dan apa yang kamu klik, menggunakan cookie dan penyimpanan lokal browser. Halaman tantangan tidak mengirim apa pun ke PostHog.',
            ],
          },
          {
            heading: 'Untuk apa kami menggunakannya',
            body: [
              'Untuk mengirim link tantanganmu dan kabar terbaru tentang Authentyc atau LeetVibeCode; untuk menilai tantanganmu; untuk menampilkan nama panggilan dan skormu di papan peringkat jika kamu memilih nama panggilan; untuk menampilkan profilmu kepada perusahaan jika kamu mengaktifkan "open to work"; untuk mencegah penyalahgunaan; untuk mengukur minat; dan untuk memperbaiki tantangan-tantangan kami, misalnya dengan menemukan bagian yang terlalu mudah atau terlalu sulit.',
              'Kami memproses data pendaftaran dan tantanganmu berdasarkan persetujuanmu, yang kamu berikan dengan mencentang kotak di formulir pendaftaran. Papan peringkat dan "open to work" masing-masing membutuhkan pilihanmu sendiri setelah kamu selesai: memilih nama panggilan, dan mencentang kotak di formulir open to work. Alamat IP dan analitik kunjungan kami proses berdasarkan kepentingan sah kami untuk mencegah penyalahgunaan dan memahami cara situs-situs ini digunakan. Kami tidak menjual datamu.',
              'Skormu dihitung secara otomatis: tes tersembunyi memeriksa apakah kodemu memberikan hasil yang diharapkan, dan skor mencerminkan tes mana yang lulus dan berapa kali kamu mengirim kode. Tidak ada AI yang menilai dirimu, dan kami tidak pernah menebak kepribadianmu. Jika kamu berstatus "open to work", perusahaan melihat skormu dan memutuskan sendiri siapa yang ingin mereka hubungi. Kamu bisa meminta kami memeriksa skormu secara manual.',
            ],
          },
          {
            heading: 'Siapa yang menerima datamu',
            body: [
              'Perusahaan yang menjalankan layanan ini untuk kami: Supabase (database dan penyimpanan file, Singapura), penyedia hosting situs kami (saat ini Vercel), Resend (pengiriman email), Lark (kotak surat hello@authentyc.ai), PostHog (analitik, Amerika Serikat), serta Anthropic dan Composio (alat AI dan integrasi yang kami gunakan untuk menjalankan Authentyc, Amerika Serikat). Mereka memproses data di Singapura, Amerika Serikat, dan negara lain di luar Indonesia. Saat mendaftar, kamu menyetujui transfer tersebut.',
              'Papan peringkat: jika kamu memilih nama panggilan, siapa pun bisa melihatnya di papan peringkat publik LeetVibeCode, bersama skormu dan tanggal kamu selesai. Tidak ada informasi lain tentang dirimu di sana. Pilih nama panggilan yang tidak mengidentifikasi dirimu jika kamu ingin tetap anonim. Kamu bisa keluar dari papan peringkat kapan saja di halaman tantanganmu.',
              '"Open to work": saat ini perusahaan belum bisa melihat data developer; perusahaan pertama mendapat akses pada Januari 2027. Jika kamu mengaktifkan "open to work", kamu menyetujui bahwa perusahaan yang terdaftar di Authentyc boleh melihat profilmu: nama, negara, pengalaman, ketersediaan, gaji harapan, profil GitHub jika kamu memberikannya, skor, kode yang kamu kirim, run yang kamu jalankan, dan rekaman suaramu. Perusahaan tersebut bisa berada di mana saja kecuali Uni Eropa, EEA, dan Inggris. Alamat emailmu tidak ditampilkan kepada mereka. Kamu bisa menonaktifkan "open to work" kapan saja dengan mengirim email ke hello@authentyc.ai, dan kami lalu menyembunyikan profilmu.',
              'Kode, run, dan rekaman tantangan disimpan secara privat di Supabase (Singapura).',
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
            body: ['Authentyc dan LeetVibeCode hanya untuk orang berusia 18 tahun ke atas. Jika kami mengetahui ada pendaftar yang lebih muda, kami menghapus datanya.'],
          },
          {
            heading: 'Keamanan',
            body: [
              'Hanya pendiri, dan alat-alat yang disebutkan di atas yang bertindak atas instruksi pendiri, yang dapat mengakses database, dan setiap koneksi ke situs-situs ini menggunakan HTTPS. Link tantanganmu berfungsi seperti kata sandi, jadi jangan dibagikan. Jika terjadi kebocoran data yang memengaruhimu, kami akan memberi tahu kamu dan pihak berwenang sesuai ketentuan hukum.',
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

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
        updated: 'Last updated 25 December 2026',
        sections: [
          {
            heading: 'Who we are',
            body: [
              'Authentyc (authentyc.ai) is run by its founder, an individual based in Indonesia, who decides how your data is used. Authentyc also runs LeetVibeCode (leetvibecode.authentyc.ai), a coding-challenge site for developers. This policy covers both sites. Contact: hello@authentyc.ai.',
              'Authentyc and LeetVibeCode are not offered in the European Union, the European Economic Area or the United Kingdom. Please do not sign up if you live there.',
            ],
          },
          {
            heading: 'What we collect',
            body: [
              'When you sign up: your email address, the country where you live, the site and the language of the page you used, and the date and version of this policy you agreed to.',
              'If you take the challenge: every input you run against the task’s old code and what it returned, every piece of code you submit, how many hidden tests each submission passed, your score, and when you started and finished.',
              'After you finish, only if you choose: a nickname for the leaderboard.',
              'If you play the practice problems, which need no sign-up: your prompts, the inputs you run, the AI’s replies and code, and your results. We store them under a random ID that a cookie keeps in your browser for up to a year, and we do not connect them to your email address. Please do not write personal information in prompts. We also check which country your connection comes from, without storing it, because we do not serve every country.',
              'Automatically: the page that sent you to us, campaign tags in the link you followed, and your IP address. The sign-up form, the challenge and the practice problems store your IP address to stop abuse and delete it after 7 days. Our website host also receives your IP address and browser details when your browser connects to it.',
              'Visit counts: we count how often the LeetVibeCode pages are opened and which site or link people came from. The counts contain no IP address, cookie or ID, and we do not try to connect them to anyone. Until 25 December 2026 both sites used PostHog, an analytics company in the United States. It recorded pages visited and clicks under a random ID in a cookie and your browser’s local storage, and received your IP address and browser details. We have stopped using it. The data it collected stays in our PostHog account until we delete it. To have it deleted sooner, write to hello@authentyc.ai.',
            ],
          },
          {
            heading: 'Why we use it',
            body: [
              'To send you your challenge link and updates about Authentyc or LeetVibeCode; to score your challenge; to run the practice problems you play; to show your nickname and score on the leaderboard if you choose a nickname; to stop abuse; to measure interest; and to improve the challenges, for example by finding parts that are too easy or too hard.',
              'We process your sign-up and challenge data with your consent, which you give by ticking the box on the sign-up form. The leaderboard needs a separate choice of yours after you finish: choosing a nickname. We process practice data because it is needed to run the game you chose to play. We process IP addresses and visit analytics on the basis of our legitimate interest in stopping abuse and understanding how the sites are used. We do not sell your data.',
              'Your score is calculated automatically: hidden tests check whether your code returns the expected results, and the score reflects which tests pass and how many times you submitted. No AI judges you, and we never infer your personality. You can ask us to check your score by hand.',
            ],
          },
          {
            heading: 'Who receives it',
            body: [
              'The companies that run the service for us: Supabase (database and file storage, Singapore), our website host (currently Vercel), Resend (email delivery), Lark (our hello@authentyc.ai mailbox), PostHog (stores the earlier analytics data until we delete it, United States), Cloudflare (runs the AI in the practice problems and receives your prompts, United States), and Anthropic and Composio (AI and integration tools we use to operate Authentyc, United States). They process data in Singapore, the United States and other countries outside Indonesia. When you sign up, you consent to that transfer. When you play a practice problem, you agree to that transfer by playing, as the notice on the problem says: your games are stored at Supabase and your prompts go to the AI at Cloudflare.',
              'The leaderboard: if you choose a nickname, anyone can see it on the public LeetVibeCode leaderboard, with your score and the date you finished. Nothing else about you appears there. Choose a nickname that does not identify you if you want to stay anonymous. You can take yourself off the leaderboard at any time on your challenge page.',
              'Employers: hiring through Authentyc, including the "open to work" option, is switched off, and we do not show your data to any employer. If we open hiring later, employers will see your data only if you separately agree to it then.',
              'Challenge code and runs are stored privately with Supabase in Singapore.',
            ],
          },
          {
            heading: 'How long we keep it',
            body: [
              'Until you ask us to delete it. IP addresses are deleted after 7 days, and practice games one year after your last move. If you delete the practice cookie, we can no longer tell which games were yours. If Authentyc shuts down, we delete everything within 30 days.',
            ],
          },
          {
            heading: 'Your rights',
            body: [
              'You can ask to see, correct or delete your data, or withdraw your consent, at any time. You can also ask us to pause or limit how we use your data, or object to your score being calculated automatically. Reply "delete" to any of our emails, or write to hello@authentyc.ai. We act on requests within 72 hours. Practice games are stored only under the random ID in the lvc_player cookie. To see or delete them, send us that ID, which is at the bottom of the list of practice problems; without it we cannot tell which games are yours.',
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
        updated: 'Terakhir diperbarui 25 Desember 2026',
        sections: [
          {
            heading: 'Siapa kami',
            body: [
              'Authentyc (authentyc.ai) dijalankan oleh pendirinya, seorang individu yang berdomisili di Indonesia, yang menentukan bagaimana datamu digunakan. Authentyc juga menjalankan LeetVibeCode (leetvibecode.authentyc.ai), situs tantangan coding untuk developer. Kebijakan ini mencakup kedua situs tersebut. Kontak: hello@authentyc.ai.',
              'Authentyc dan LeetVibeCode tidak tersedia di Uni Eropa, Kawasan Ekonomi Eropa (EEA), dan Inggris. Jangan mendaftar jika kamu tinggal di sana.',
            ],
          },
          {
            heading: 'Data yang kami kumpulkan',
            body: [
              'Saat kamu mendaftar: alamat email, negara tempat tinggalmu, situs dan bahasa halaman yang kamu gunakan, serta tanggal dan versi kebijakan ini yang kamu setujui.',
              'Jika kamu mengerjakan tantangan: setiap input yang kamu jalankan pada kode lama dalam tugas beserta hasilnya, setiap kode yang kamu kirim, jumlah tes tersembunyi yang lulus pada setiap kiriman, skormu, serta waktu kamu mulai dan selesai.',
              'Setelah selesai, hanya jika kamu memilih: nama panggilan untuk papan peringkat.',
              'Jika kamu memainkan soal latihan, yang tidak memerlukan pendaftaran: prompt yang kamu tulis, input yang kamu jalankan, balasan dan kode dari AI, serta hasilmu. Kami menyimpannya dengan ID acak yang disimpan oleh cookie di browser-mu paling lama satu tahun, dan kami tidak menghubungkannya dengan alamat emailmu. Mohon jangan menulis informasi pribadi di dalam prompt. Kami juga memeriksa dari negara mana koneksimu berasal, tanpa menyimpannya, karena kami tidak melayani semua negara.',
              'Secara otomatis: halaman yang mengarahkanmu ke situs kami, tag kampanye pada tautan yang kamu buka, dan alamat IP. Formulir pendaftaran, halaman tantangan, dan soal latihan menyimpan alamat IP untuk mencegah penyalahgunaan dan menghapusnya setelah 7 hari. Penyedia hosting situs kami juga menerima alamat IP dan informasi browser-mu saat browser-mu terhubung ke server mereka.',
              'Jumlah kunjungan: kami menghitung berapa kali halaman LeetVibeCode dibuka dan dari situs atau tautan mana pengunjung datang. Hitungan itu tidak memuat alamat IP, cookie, atau ID, dan kami tidak berusaha menghubungkannya dengan siapa pun. Sampai 25 Desember 2026 kedua situs ini menggunakan PostHog, perusahaan analitik di Amerika Serikat. PostHog mencatat halaman yang dikunjungi dan klik dengan ID acak di cookie dan penyimpanan lokal browser-mu, serta menerima alamat IP dan informasi browser-mu. Kami sudah berhenti menggunakannya. Data yang dikumpulkannya tetap tersimpan di akun PostHog kami sampai kami menghapusnya. Jika ingin data itu dihapus lebih cepat, kirim email ke hello@authentyc.ai.',
            ],
          },
          {
            heading: 'Untuk apa kami menggunakannya',
            body: [
              'Untuk mengirim link tantanganmu dan kabar terbaru tentang Authentyc atau LeetVibeCode; untuk menilai tantanganmu; untuk menjalankan soal latihan yang kamu mainkan; untuk menampilkan nama panggilan dan skormu di papan peringkat jika kamu memilih nama panggilan; untuk mencegah penyalahgunaan; untuk mengukur minat; dan untuk memperbaiki tantangan-tantangan kami, misalnya dengan menemukan bagian yang terlalu mudah atau terlalu sulit.',
              'Kami memproses data pendaftaran dan tantanganmu berdasarkan persetujuanmu, yang kamu berikan dengan mencentang kotak di formulir pendaftaran. Papan peringkat membutuhkan pilihan terpisah darimu setelah kamu selesai: memilih nama panggilan. Data latihan kami proses karena diperlukan untuk menjalankan permainan yang kamu pilih. Alamat IP dan analitik kunjungan kami proses berdasarkan kepentingan sah kami untuk mencegah penyalahgunaan dan memahami cara situs-situs ini digunakan. Kami tidak menjual datamu.',
              'Skormu dihitung secara otomatis: tes tersembunyi memeriksa apakah kodemu memberikan hasil yang diharapkan, dan skor mencerminkan tes mana yang lulus dan berapa kali kamu mengirim kode. Tidak ada AI yang menilai dirimu, dan kami tidak pernah menebak kepribadianmu. Kamu bisa meminta kami memeriksa skormu secara manual.',
            ],
          },
          {
            heading: 'Siapa yang menerima datamu',
            body: [
              'Perusahaan yang menjalankan layanan ini untuk kami: Supabase (database dan penyimpanan file, Singapura), penyedia hosting situs kami (saat ini Vercel), Resend (pengiriman email), Lark (kotak surat hello@authentyc.ai), PostHog (menyimpan data analitik lama sampai kami menghapusnya, Amerika Serikat), Cloudflare (menjalankan AI di soal latihan dan menerima prompt-mu, Amerika Serikat), serta Anthropic dan Composio (alat AI dan integrasi yang kami gunakan untuk menjalankan Authentyc, Amerika Serikat). Mereka memproses data di Singapura, Amerika Serikat, dan negara lain di luar Indonesia. Saat mendaftar, kamu menyetujui transfer tersebut. Saat memainkan soal latihan, kamu menyetujui transfer tersebut dengan bermain, sebagaimana disebutkan dalam pemberitahuan di soal itu: permainanmu disimpan di Supabase dan prompt-mu dikirim ke AI di Cloudflare.',
              'Papan peringkat: jika kamu memilih nama panggilan, siapa pun bisa melihatnya di papan peringkat publik LeetVibeCode, bersama skormu dan tanggal kamu selesai. Tidak ada informasi lain tentang dirimu di sana. Pilih nama panggilan yang tidak mengidentifikasi dirimu jika kamu ingin tetap anonim. Kamu bisa keluar dari papan peringkat kapan saja di halaman tantanganmu.',
              'Perusahaan pemberi kerja: perekrutan lewat Authentyc, termasuk pilihan "open to work", sedang dinonaktifkan, dan kami tidak menampilkan datamu kepada pemberi kerja mana pun. Jika nanti kami membuka layanan perekrutan, pemberi kerja hanya akan melihat datamu jika kamu menyetujuinya secara terpisah saat itu.',
              'Kode dan run tantangan disimpan secara privat di Supabase (Singapura).',
            ],
          },
          {
            heading: 'Berapa lama kami menyimpannya',
            body: [
              'Sampai kamu meminta kami menghapusnya. Alamat IP dihapus setelah 7 hari, dan permainan latihan dihapus satu tahun setelah langkah terakhirmu. Jika kamu menghapus cookie latihan, kami tidak bisa lagi mengetahui permainan mana yang milikmu. Jika Authentyc berhenti beroperasi, kami menghapus semuanya dalam 30 hari.',
            ],
          },
          {
            heading: 'Hak-hakmu',
            body: [
              'Kamu bisa meminta untuk melihat, memperbaiki, atau menghapus datamu, atau menarik persetujuanmu, kapan saja. Kamu juga bisa meminta kami menunda atau membatasi pemrosesan datamu, atau mengajukan keberatan atas skor yang dihitung secara otomatis. Balas email kami dengan kata "hapus", atau kirim email ke hello@authentyc.ai. Kami menindaklanjuti permintaan dalam 3 × 24 jam. Permainan latihan hanya disimpan dengan ID acak di cookie lvc_player. Untuk melihat atau menghapusnya, kirimkan ID itu kepada kami; ID itu ada di bagian bawah daftar soal latihan. Tanpa ID itu kami tidak bisa mengetahui permainan mana yang milikmu.',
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

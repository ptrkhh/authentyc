import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Use · Ketentuan Penggunaan | Authentyc',
  description: 'The terms for using authentyc.ai, LeetVibeCode and the coding challenge.',
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use · Ketentuan Penggunaan"
      en={{
        language: 'English',
        updated: 'Last updated 28 December 2026',
        sections: [
          {
            heading: 'About these terms',
            body: [
              'These terms apply to authentyc.ai, to LeetVibeCode (leetvibecode.authentyc.ai) and to the coding challenge. Authentyc runs LeetVibeCode, and both are run by Authentyc’s founder, an individual based in Indonesia. By using either site or signing up, you agree to these terms and to our privacy policy.',
            ],
          },
          {
            heading: 'Who can use Authentyc and LeetVibeCode',
            body: [
              'You must be 18 or over. Neither site is available to people who live in the European Union, the European Economic Area or the United Kingdom, or to businesses based there. Neither is available in Cuba, Iran or North Korea.',
            ],
          },
          {
            heading: 'Signing up',
            body: [
              'Signing up is free and creates no obligation for you or for us. We may invite people in stages, change our plans or close Authentyc or LeetVibeCode.',
            ],
          },
          {
            heading: 'No jobs or hiring',
            body: [
              'Authentyc does not offer jobs or hiring at the moment. A score or a place on the leaderboard is not an offer of work. We do not employ developers or introduce them to employers.',
            ],
          },
          {
            heading: 'Developers never pay',
            body: [
              'Authentyc and LeetVibeCode never charge developers. Anyone who asks a developer for money or offers work in our name is not us. Please report them to hello@authentyc.ai.',
            ],
          },
          {
            heading: 'Your conduct',
            body: [
              'Sign up only with your own email address, only once, and give accurate information. Do not attack or overload the sites, or try to get around the challenge’s limits, for example by trying to read its hidden tests or by taking it under more than one account.',
            ],
          },
          {
            heading: 'The challenge',
            body: [
              'Take the challenge once and do it yourself. You may use any AI tools, including agents that call the challenge’s API for you, but no other person may do the challenge for you. Please do not publish the task, its brief or what you found out about its old code.',
              'Your code stays yours. You allow us to store and score it until you ask us to remove it or the period in our privacy policy ends.',
              'Your score is calculated automatically by hidden tests. It measures how your code did on one task, not your worth as a developer. If you think it is wrong, write to hello@authentyc.ai and we will check it by hand. We may cancel a score if we have good reason to believe these rules were broken, and we will tell you why.',
            ],
          },
          {
            heading: 'Practice problems',
            body: [
              'The practice problems are free, need no sign-up and do not count on the leaderboard. You play by prompting a built-in AI that all players share: it can be wrong, it has a daily limit, and it may be unavailable. Use it only to play the problems, never for anything unlawful or harmful, and do not put personal information in your prompts. The rule about taking the challenge once does not apply to practice.',
            ],
          },
          {
            heading: 'Your data in the practice problems',
            body: [
              'When you make your first move in a practice problem, you and Authentyc make an agreement that costs you nothing: we run the problem online, and you play it under these terms. For that we process your prompts, runs, code and results, and a random ID in a cookie. We need them to get the AI’s answer, test the code, show you the result and let you continue later.',
              'If we do not process this data, you can read the problems but not play them. The effect on you is small: an AI system in the United States receives your prompts, and your games are stored in Singapore for one year after your last move. We do not use your results to make decisions about you.',
              'You can see, correct or delete your games, ask us to pause, or object, as our privacy policy explains. We guarantee that we process this data as Indonesian data protection law requires, that we respect your rights, that we keep the data secure and that we act on your requests within 72 hours.',
              'Those involved are you, Authentyc, Supabase (storage), Cloudflare (the AI) and our website host, which our privacy policy names.',
            ],
          },
          {
            heading: 'The leaderboard',
            body: [
              'If you choose a nickname, the public LeetVibeCode leaderboard shows it with your score and the date you finished. Do not choose a nickname that pretends to be someone else or that is offensive; we may remove such a nickname. You can take yourself off the leaderboard at any time. There are no prizes.',
            ],
          },
          {
            heading: 'Liability',
            body: [
              'The sites and the challenge are provided as they are. To the extent the law allows, we are not liable for indirect or consequential losses, and our total liability to you is limited to the greater of US$100 and the amount you paid us in the 12 months before the claim.',
              'Nothing in these terms excludes liability for fraud, intent or gross negligence, or any guarantee the law does not let us exclude, including under the Australian Consumer Law.',
            ],
          },
          {
            heading: 'Governing law',
            body: [
              'Indonesian law governs these terms. Nothing in them limits any rights you have under the consumer protection laws of the country where you live.',
              'For users in Indonesia the Bahasa Indonesia text prevails; elsewhere the English text prevails.',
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
        updated: 'Terakhir diperbarui 28 Desember 2026',
        sections: [
          {
            heading: 'Tentang ketentuan ini',
            body: [
              'Ketentuan ini berlaku untuk authentyc.ai, untuk LeetVibeCode (leetvibecode.authentyc.ai) dan untuk tantangan coding. LeetVibeCode dijalankan oleh Authentyc, dan keduanya dijalankan oleh pendiri Authentyc, seorang individu yang berdomisili di Indonesia. Dengan menggunakan salah satu situs atau mendaftar, kamu menyetujui ketentuan ini dan kebijakan privasi kami.',
            ],
          },
          {
            heading: 'Siapa yang bisa menggunakan Authentyc dan LeetVibeCode',
            body: [
              'Kamu harus berusia minimal 18 tahun. Kedua situs ini tidak tersedia bagi orang yang tinggal di Uni Eropa, Kawasan Ekonomi Eropa (EEA), atau Inggris, maupun bagi usaha yang berada di sana. Keduanya juga tidak tersedia di Kuba, Iran, dan Korea Utara.',
            ],
          },
          {
            heading: 'Mendaftar',
            body: [
              'Mendaftar itu gratis dan tidak menimbulkan kewajiban apa pun bagimu maupun bagi kami. Kami bisa mengundang pendaftar secara bertahap, mengubah rencana, atau menutup Authentyc atau LeetVibeCode.',
            ],
          },
          {
            heading: 'Tidak ada lowongan atau perekrutan',
            body: [
              'Saat ini Authentyc tidak menawarkan pekerjaan atau layanan perekrutan. Skor atau posisi di papan peringkat bukan tawaran kerja. Kami tidak mempekerjakan developer dan tidak memperkenalkan mereka kepada pemberi kerja.',
            ],
          },
          {
            heading: 'Developer tidak pernah membayar',
            body: [
              'Authentyc dan LeetVibeCode tidak pernah memungut biaya dari developer. Siapa pun yang meminta uang kepada developer atau menawarkan kerja atas nama kami bukanlah kami. Laporkan ke hello@authentyc.ai.',
            ],
          },
          {
            heading: 'Perilaku pengguna',
            body: [
              'Daftar hanya dengan alamat emailmu sendiri, cukup satu kali, dan berikan informasi yang benar. Jangan menyerang atau membebani situs-situs ini, dan jangan mencoba mengakali batasan tantangan ini, misalnya dengan mencoba membaca tes tersembunyinya atau mengerjakannya dengan lebih dari satu akun.',
            ],
          },
          {
            heading: 'Tantangan',
            body: [
              'Kerjakan tantangan ini satu kali dan oleh dirimu sendiri. Kamu boleh memakai AI apa pun, termasuk agent yang memanggil API tantangan untukmu, tetapi orang lain tidak boleh mengerjakannya untukmu. Mohon jangan menyebarkan tugas, brief, atau temuanmu tentang kode lamanya.',
              'Kodemu tetap milikmu. Kamu mengizinkan kami menyimpan dan menilainya sampai kamu meminta kami menghapusnya atau masa simpan dalam kebijakan privasi kami berakhir.',
              'Skormu dihitung otomatis oleh tes tersembunyi. Skor itu mengukur hasil kodemu pada satu tugas, bukan nilai dirimu sebagai developer. Jika menurutmu skornya salah, kirim email ke hello@authentyc.ai dan kami akan memeriksanya secara manual. Kami bisa membatalkan skor jika ada alasan kuat untuk meyakini aturan ini dilanggar, dan kami akan memberi tahu alasannya.',
            ],
          },
          {
            heading: 'Soal latihan',
            body: [
              'Soal latihan gratis, tidak memerlukan pendaftaran, dan tidak masuk papan peringkat. Kamu bermain dengan memberi prompt kepada AI bawaan yang dipakai bersama oleh semua pemain: AI itu bisa keliru, punya batas harian, dan bisa saja tidak tersedia. Gunakan AI itu hanya untuk memainkan soal, jangan pernah untuk hal yang melanggar hukum atau merugikan, dan jangan menulis informasi pribadi di dalam prompt. Aturan tentang mengerjakan tantangan satu kali tidak berlaku untuk soal latihan.',
            ],
          },
          {
            heading: 'Datamu di soal latihan',
            body: [
              'Saat kamu membuat langkah pertama di soal latihan, kamu dan Authentyc membuat perjanjian tanpa biaya: kami menjalankan soal itu secara daring, dan kamu memainkannya sesuai ketentuan ini. Untuk itu kami memproses prompt, run, kode, dan hasilmu, serta ID acak dalam cookie. Kami memerlukannya untuk mendapatkan jawaban AI, menguji kode, menampilkan hasilnya, dan memungkinkanmu melanjutkan nanti.',
              'Jika kami tidak memproses data ini, kamu bisa membaca soal tetapi tidak bisa memainkannya. Dampaknya bagimu kecil: sistem AI di Amerika Serikat menerima prompt-mu, dan permainanmu disimpan di Singapura selama satu tahun setelah langkah terakhirmu. Kami tidak menggunakan hasilmu untuk mengambil keputusan tentang dirimu.',
              'Kamu bisa melihat, memperbaiki, atau menghapus permainanmu, meminta kami menunda pemrosesan, atau mengajukan keberatan, sebagaimana dijelaskan dalam kebijakan privasi kami. Kami menjamin bahwa kami memproses data ini sesuai dengan ketentuan peraturan perundang-undangan di bidang pelindungan data pribadi, memenuhi hak-hakmu, menjaga keamanan data, dan menindaklanjuti permintaanmu dalam 3 × 24 jam.',
              'Pihak yang terlibat adalah kamu, Authentyc, Supabase (penyimpanan), Cloudflare (AI), dan penyedia hosting situs kami, yang disebutkan dalam kebijakan privasi kami.',
            ],
          },
          {
            heading: 'Papan peringkat',
            body: [
              'Jika kamu memilih nama panggilan, papan peringkat publik LeetVibeCode menampilkannya bersama skormu dan tanggal kamu selesai. Jangan memilih nama panggilan yang menyamar sebagai orang lain atau yang menyinggung; kami bisa menghapus nama panggilan seperti itu. Kamu bisa keluar dari papan peringkat kapan saja. Tidak ada hadiah.',
            ],
          },
          {
            heading: 'Tanggung jawab',
            body: [
              'Kedua situs dan tantangan ini disediakan apa adanya. Sejauh diizinkan hukum, kami tidak bertanggung jawab atas kerugian tidak langsung atau konsekuensial, dan total tanggung jawab kami kepadamu terbatas pada jumlah yang lebih besar antara US$100 dan jumlah yang kamu bayarkan kepada kami dalam 12 bulan sebelum klaim.',
              'Tidak ada bagian dari ketentuan ini yang mengecualikan tanggung jawab atas penipuan, kesengajaan, atau kelalaian berat, atau jaminan apa pun yang menurut hukum tidak boleh dikecualikan, termasuk berdasarkan Australian Consumer Law.',
            ],
          },
          {
            heading: 'Hukum yang berlaku',
            body: [
              'Ketentuan ini tunduk pada hukum Republik Indonesia. Tidak ada bagian dari ketentuan ini yang membatasi hakmu berdasarkan hukum perlindungan konsumen di negara tempat kamu tinggal.',
              'Bagi pengguna di Indonesia, teks Bahasa Indonesia yang berlaku; di luar Indonesia, teks bahasa Inggris yang berlaku.',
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

import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Use · Ketentuan Penggunaan | Authentyc',
  description: 'The terms for using authentyc.ai, LeetVibeCode, the Authentyc early-access list and the coding challenge.',
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use · Ketentuan Penggunaan"
      en={{
        language: 'English',
        updated: 'Last updated 11 December 2026',
        sections: [
          {
            heading: 'About these terms',
            body: [
              'These terms apply to authentyc.ai, to LeetVibeCode (leetvibecode.authentyc.ai), to the Authentyc early-access list for employers and to the coding challenge for developers, which Authentyc calls the work test. Authentyc runs LeetVibeCode, and both are run by Authentyc’s founder, an individual based in Indonesia. By using either site or signing up, you agree to these terms and to our privacy policy.',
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
            heading: 'No guarantee of work or hires',
            body: [
              'We do not promise that developers will get work or that employers will find someone to hire. We do not employ developers, and we are not a party to any agreement between an employer and a developer.',
            ],
          },
          {
            heading: 'Developers never pay',
            body: [
              'Authentyc and LeetVibeCode never charge developers, and all work offered through Authentyc is remote. Anyone who asks a developer for money in our name, or offers work through us that requires travelling abroad, is not us. Please report them to hello@authentyc.ai.',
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
              'Take the challenge once and do it yourself. You may use any AI tools, including agents that call the challenge’s API for you, but no other person may do the challenge for you, and the voice recording must be you explaining your own work. Please do not publish the task, its brief or what you found out about its old code.',
              'Your code and recording stay yours. You allow us to store and score them and, if you switch on open to work, to show them to employers as the privacy policy describes, until you ask us to remove them.',
              'Your score is calculated automatically by hidden tests. It measures how your code did on one task, not your worth as a developer. If you think it is wrong, write to hello@authentyc.ai and we will check it by hand. We may cancel a score if we have good reason to believe these rules were broken, and we will tell you why.',
            ],
          },
          {
            heading: 'The leaderboard',
            body: [
              'If you choose a nickname, the public LeetVibeCode leaderboard shows it with your score and the date you finished. Do not choose a nickname that pretends to be someone else or that is offensive; we may remove such a nickname. You can take yourself off the leaderboard at any time. There are no prizes.',
            ],
          },
          {
            heading: 'Paid plans',
            body: ['Paid access for employers will have its own price, terms and refund policy, shown to you before you pay.'],
          },
          {
            heading: 'Liability',
            body: [
              'The sites, the list and the challenge are provided as they are. To the extent the law allows, we are not liable for indirect or consequential losses, and our total liability to you is limited to the greater of US$100 and the amount you paid us in the 12 months before the claim.',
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
        updated: 'Terakhir diperbarui 11 Desember 2026',
        sections: [
          {
            heading: 'Tentang ketentuan ini',
            body: [
              'Ketentuan ini berlaku untuk authentyc.ai, untuk LeetVibeCode (leetvibecode.authentyc.ai), untuk daftar akses awal Authentyc bagi perusahaan, dan untuk tantangan coding bagi developer, yang oleh Authentyc disebut tes kerja. LeetVibeCode dijalankan oleh Authentyc, dan keduanya dijalankan oleh pendiri Authentyc, seorang individu yang berdomisili di Indonesia. Dengan menggunakan salah satu situs atau mendaftar, kamu menyetujui ketentuan ini dan kebijakan privasi kami.',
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
            heading: 'Tidak ada jaminan kerja',
            body: [
              'Kami tidak menjanjikan bahwa developer akan mendapat pekerjaan atau bahwa perusahaan akan menemukan orang untuk dipekerjakan. Kami tidak mempekerjakan developer dan bukan pihak dalam perjanjian apa pun antara perusahaan dan developer.',
            ],
          },
          {
            heading: 'Developer tidak pernah membayar',
            body: [
              'Authentyc dan LeetVibeCode tidak pernah memungut biaya dari developer, dan semua pekerjaan yang ditawarkan lewat Authentyc bersifat remote. Siapa pun yang meminta uang kepada developer atas nama kami, atau menawarkan kerja lewat kami yang mengharuskan berangkat ke luar negeri, bukanlah kami. Laporkan ke hello@authentyc.ai.',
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
              'Kerjakan tantangan ini satu kali dan oleh dirimu sendiri. Kamu boleh memakai AI apa pun, termasuk agent yang memanggil API tantangan untukmu, tetapi orang lain tidak boleh mengerjakannya untukmu, dan rekaman suaranya harus berisi dirimu sendiri yang menjelaskan pekerjaanmu. Mohon jangan menyebarkan tugas, brief, atau temuanmu tentang kode lamanya.',
              'Kode dan rekamanmu tetap milikmu. Kamu mengizinkan kami menyimpan dan menilainya dan, jika kamu mengaktifkan "open to work", menampilkannya kepada perusahaan seperti dijelaskan dalam kebijakan privasi, sampai kamu meminta kami menghapusnya.',
              'Skormu dihitung otomatis oleh tes tersembunyi. Skor itu mengukur hasil kodemu pada satu tugas, bukan nilai dirimu sebagai developer. Jika menurutmu skornya salah, kirim email ke hello@authentyc.ai dan kami akan memeriksanya secara manual. Kami bisa membatalkan skor jika ada alasan kuat untuk meyakini aturan ini dilanggar, dan kami akan memberi tahu alasannya.',
            ],
          },
          {
            heading: 'Papan peringkat',
            body: [
              'Jika kamu memilih nama panggilan, papan peringkat publik LeetVibeCode menampilkannya bersama skormu dan tanggal kamu selesai. Jangan memilih nama panggilan yang menyamar sebagai orang lain atau yang menyinggung; kami bisa menghapus nama panggilan seperti itu. Kamu bisa keluar dari papan peringkat kapan saja. Tidak ada hadiah.',
            ],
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
              'Kedua situs, daftar akses awal, dan tantangan ini disediakan apa adanya. Sejauh diizinkan hukum, kami tidak bertanggung jawab atas kerugian tidak langsung atau konsekuensial, dan total tanggung jawab kami kepadamu terbatas pada jumlah yang lebih besar antara US$100 dan jumlah yang kamu bayarkan kepada kami dalam 12 bulan sebelum klaim.',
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

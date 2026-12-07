import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Use · Ketentuan Penggunaan | Authentyc',
  description: 'The terms for using authentyc.ai, the Authentyc early-access list and the work test.',
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use · Ketentuan Penggunaan"
      en={{
        language: 'English',
        updated: 'Last updated 7 December 2026',
        sections: [
          {
            heading: 'About these terms',
            body: [
              'These terms apply to authentyc.ai, the Authentyc early-access list for employers and the work test for developers. Authentyc is run by its founder, an individual based in Indonesia. By using the site or signing up, you agree to these terms and to our privacy policy.',
            ],
          },
          {
            heading: 'Who can use Authentyc',
            body: [
              'You must be 18 or over. Authentyc is not available to people who live in the European Union, the European Economic Area or the United Kingdom, or to businesses based there. It is also not available in Cuba, Iran or North Korea.',
            ],
          },
          {
            heading: 'Signing up',
            body: [
              'Signing up is free and creates no obligation for you or for us. We may invite people in stages, change our plans or close Authentyc.',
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
              'Authentyc never charges developers, and all work offered through Authentyc is remote. Anyone who asks a developer for money in our name, or offers work through us that requires travelling abroad, is not us. Please report them to hello@authentyc.ai.',
            ],
          },
          {
            heading: 'Your conduct',
            body: [
              'Sign up only with your own email address, only once, and give accurate information. Do not attack or overload the site, or try to get around the work test’s limits, for example by trying to read its hidden tests or by taking it under more than one account.',
            ],
          },
          {
            heading: 'The work test',
            body: [
              'Take the test once and do it yourself. You may use any AI tools, including agents that call the test’s API for you, but no other person may do the test for you, and the voice recording must be you explaining your own work. Please do not publish the task, its brief or what you found out about its old code.',
              'Your code and recording stay yours. You allow us to store them, score them and show them to employers as the privacy policy describes, until you ask us to remove them.',
              'Your score is calculated automatically by hidden tests. It measures how your code did on one task, not your worth as a developer. If you think it is wrong, write to hello@authentyc.ai and we will check it by hand. We may cancel a score if we have good reason to believe these rules were broken, and we will tell you why.',
            ],
          },
          {
            heading: 'Paid plans',
            body: ['Paid access for employers will have its own price, terms and refund policy, shown to you before you pay.'],
          },
          {
            heading: 'Liability',
            body: [
              'The site, the list and the work test are provided as they are. To the extent the law allows, we are not liable for indirect or consequential losses, and our total liability to you is limited to the greater of US$100 and the amount you paid us in the 12 months before the claim.',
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
        updated: 'Terakhir diperbarui 7 Desember 2026',
        sections: [
          {
            heading: 'Tentang ketentuan ini',
            body: [
              'Ketentuan ini berlaku untuk authentyc.ai, daftar akses awal Authentyc untuk perusahaan, dan tes kerja untuk developer. Authentyc dijalankan oleh pendirinya, seorang individu yang berdomisili di Indonesia. Dengan menggunakan situs ini atau mendaftar, kamu menyetujui ketentuan ini dan kebijakan privasi kami.',
            ],
          },
          {
            heading: 'Siapa yang bisa menggunakan Authentyc',
            body: [
              'Kamu harus berusia minimal 18 tahun. Authentyc tidak tersedia bagi orang yang tinggal di Uni Eropa, Kawasan Ekonomi Eropa (EEA), atau Inggris, maupun bagi usaha yang berada di sana. Authentyc juga tidak tersedia di Kuba, Iran, dan Korea Utara.',
            ],
          },
          {
            heading: 'Mendaftar',
            body: [
              'Mendaftar itu gratis dan tidak menimbulkan kewajiban apa pun bagimu maupun bagi kami. Kami bisa mengundang pendaftar secara bertahap, mengubah rencana, atau menutup Authentyc.',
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
              'Authentyc tidak pernah memungut biaya dari developer, dan semua pekerjaan yang ditawarkan lewat Authentyc bersifat remote. Siapa pun yang meminta uang kepada developer atas nama kami, atau menawarkan kerja lewat kami yang mengharuskan berangkat ke luar negeri, bukanlah kami. Laporkan ke hello@authentyc.ai.',
            ],
          },
          {
            heading: 'Perilaku pengguna',
            body: [
              'Daftar hanya dengan alamat emailmu sendiri, cukup satu kali, dan berikan informasi yang benar. Jangan menyerang atau membebani situs ini, dan jangan mencoba mengakali batasan tes kerja, misalnya dengan mencoba membaca tes tersembunyinya atau mengerjakannya dengan lebih dari satu akun.',
            ],
          },
          {
            heading: 'Tes kerja',
            body: [
              'Kerjakan tes ini satu kali dan oleh dirimu sendiri. Kamu boleh memakai AI apa pun, termasuk agent yang memanggil API tes untukmu, tetapi orang lain tidak boleh mengerjakannya untukmu, dan rekaman suaranya harus kamu sendiri yang menjelaskan pekerjaanmu. Mohon jangan menyebarkan tugas, brief, atau temuanmu tentang kode lamanya.',
              'Kode dan rekamanmu tetap milikmu. Kamu mengizinkan kami menyimpan, menilai, dan menampilkannya kepada perusahaan seperti dijelaskan dalam kebijakan privasi, sampai kamu meminta kami menghapusnya.',
              'Skormu dihitung otomatis oleh tes tersembunyi. Skor itu mengukur hasil kodemu pada satu tugas, bukan nilai dirimu sebagai developer. Jika menurutmu skornya salah, kirim email ke hello@authentyc.ai dan kami akan memeriksanya secara manual. Kami bisa membatalkan skor jika ada alasan kuat untuk meyakini aturan ini dilanggar, dan kami akan memberi tahu alasannya.',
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
              'Situs, daftar akses awal, dan tes kerja ini disediakan apa adanya. Sejauh diizinkan hukum, kami tidak bertanggung jawab atas kerugian tidak langsung, dan total tanggung jawab kami kepadamu terbatas pada jumlah yang lebih besar antara US$100 dan jumlah yang kamu bayarkan kepada kami dalam 12 bulan sebelum klaim.',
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

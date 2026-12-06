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
        updated: 'Last updated 6 December 2026',
        sections: [
          {
            heading: 'About these terms',
            body: [
              'These terms apply to authentyc.ai, the Authentyc early-access list and the work test. Authentyc is run by its founder, an individual based in Indonesia. By using the site or joining the list, you agree to these terms and to our privacy policy.',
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
            heading: 'The work test',
            body: [
              'Do the test yourself. You may use AI tools as the task allows, but the recording must be your own voice. Your answer and recording stay yours. You allow us to store them and show them to employers as the privacy policy describes, until you ask us to remove them.',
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
        updated: 'Terakhir diperbarui 6 Desember 2026',
        sections: [
          {
            heading: 'Tentang ketentuan ini',
            body: [
              'Ketentuan ini berlaku untuk authentyc.ai, daftar tunggu Authentyc, dan tes kerja. Authentyc dijalankan oleh pendirinya, seorang individu yang berdomisili di Indonesia. Dengan menggunakan situs ini atau mendaftar, kamu menyetujui ketentuan ini dan kebijakan privasi kami.',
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
            heading: 'Tes kerja',
            body: [
              'Kerjakan tes ini sendiri. Kamu boleh memakai AI sesuai yang diizinkan tugasnya, tetapi rekamannya harus suaramu sendiri. Jawaban dan rekamanmu tetap milikmu. Kamu mengizinkan kami menyimpan dan menampilkannya kepada perusahaan seperti dijelaskan dalam kebijakan privasi, sampai kamu meminta kami menghapusnya.',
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
              'Situs, daftar tunggu, dan tes kerja ini disediakan apa adanya. Sejauh diizinkan hukum, kami tidak bertanggung jawab atas kerugian tidak langsung, dan total tanggung jawab kami kepadamu terbatas pada jumlah yang lebih besar antara US$100 dan jumlah yang kamu bayarkan kepada kami dalam 12 bulan sebelum klaim.',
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

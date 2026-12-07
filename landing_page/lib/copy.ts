/**
 * Landing page copy: employers in English (/), developers in English (/developers) and
 * Bahasa Indonesia (/id).
 */

type Item = { title: string; body: string };
export type Lang = 'en' | 'id';

export interface Copy {
  lang: Lang;
  side: 'employer' | 'developer';
  /** Header links to the other pages; `lang` marks a link to another language. */
  links: { href: string; label: string; lang?: Lang }[];
  hero: { eyebrow: string; title: string; subtitle: string };
  steps: { heading: string; items: Item[] };
  points: { heading: string; items: Item[] };
  notice?: Item;
  faq: { heading: string; items: Item[] };
  form: {
    heading: string;
    body: string;
    email: string;
    emailPlaceholder: string;
    country: string;
    choose: string;
    consent: { before: string; link: string; href: string; after: string };
    submit: string;
    submitting: string;
    success: string;
    invalid: string;
    rateLimited: string;
    error: string;
  };
  footer: { privacy: string; terms: string; contact: string };
}

const footer = { privacy: 'Privacy', terms: 'Terms', contact: 'Contact' };
const formErrors = {
  invalid: 'Please check the form and try again.',
  rateLimited: 'Too many attempts. Please try again in an hour.',
  error: 'Something went wrong. Please try again, or email hello@authentyc.ai.',
};

export const EMPLOYER_COPY: Copy = {
  lang: 'en',
  side: 'employer',
  links: [{ href: '/developers', label: 'For developers' }],
  hero: {
    eyebrow: 'Early access · First profiles in January 2027',
    title: 'Hire AI-native developers, proven on a real task.',
    subtitle:
      'Every developer on Authentyc takes the same kind of timed task, with any AI tools they like: an incomplete brief and old code with undocumented quirks. Hidden tests score the result. You see the score next to what AI managed alone on the same task, plus their code, every experiment they ran and a short voice walkthrough.',
  },
  steps: {
    heading: 'How it works',
    items: [
      {
        title: 'They take a timed work task',
        body: '45 minutes, any AI tools. The brief is incomplete on purpose: the missing details are in old code they can run only a few times, the way real work hides its requirements.',
      },
      {
        title: 'Hidden tests score the code',
        body: 'Our servers run their code against hidden cases and score it out of 100. No AI judges people, and nothing guesses at personality.',
      },
      {
        title: 'You see the work behind the score',
        body: 'Their score next to AI alone, their code, every run they made, and a voice note in which they explain their approach.',
      },
      {
        title: 'You contact who you like',
        body: 'Message any developer and agree terms with them directly. Authentyc is not an agency and takes no cut of their pay.',
      },
    ],
  },
  points: {
    heading: 'What the score tells you',
    items: [
      {
        title: 'Judgment, not memory',
        body: 'The task rewards finding out what is actually needed: probing old code, spotting what the brief leaves out, and checking what the AI produces. Memorized algorithms do not help.',
      },
      {
        title: 'Measured against AI alone',
        body: 'We run every task through AI on its own too: the brief pasted into a chatbot, and an AI agent with the same runs and time. You see each score next to those numbers.',
      },
      {
        title: 'Starting in Southeast Asia',
        body: 'Developers join from most countries, and our first cohort is in Indonesia, one hour behind Singapore. Every profile shows expected monthly pay and availability up front.',
      },
    ],
  },
  faq: {
    heading: 'Questions',
    items: [
      {
        title: 'What will it cost?',
        body: 'Joining the early-access list is free. When profiles open in January 2027, contacting developers will cost US$49 for 30 days, with no automatic renewal. Developers never pay anything.',
      },
      {
        title: 'Do you employ the developers?',
        body: 'No. You hire or contract developers directly and set the terms with them. We test skills and show you the results.',
      },
      {
        title: 'Why compare with AI alone?',
        body: 'Because you could use AI yourself. The comparison shows how much a developer adds on top of it.',
      },
      {
        title: 'Do you use AI to rank people?',
        body: 'No. Scores come from fixed hidden tests on the code, not from an AI’s opinion, and we never infer personality. Everything else you judge yourself.',
      },
      {
        title: 'Where do you operate?',
        body: 'Everywhere except the EU, the EEA, the UK and countries under comprehensive US sanctions, for employers and developers alike. Every role is remote.',
      },
    ],
  },
  form: {
    heading: 'Get early access',
    body: 'Free to join. We will email you when the first profiles are ready.',
    email: 'Work email',
    emailPlaceholder: 'you@company.com',
    country: 'Where your business is based',
    choose: 'Choose one',
    consent: {
      before: 'I agree to the ',
      link: 'privacy policy',
      href: '/privacy',
      after: ' and to emails about Authentyc early access.',
    },
    submit: 'Join the early-access list',
    submitting: 'Joining…',
    success: "You're on the list. We'll email you when the first profiles are ready in January 2027.",
    ...formErrors,
  },
  footer,
};

export const DEVELOPER_COPY: Copy = {
  lang: 'en',
  side: 'developer',
  links: [
    { href: '/', label: 'For employers' },
    { href: '/id', label: 'Bahasa Indonesia', lang: 'id' },
  ],
  hero: {
    eyebrow: 'Free for developers · The work test is open',
    title: 'AI can write code. Show employers what you add.',
    subtitle:
      'Take one 45-minute work task with any AI tools you like. Hidden tests score your code, and you see how it compares with AI alone. Your score, your code and a short voice note become a profile that remote employers can find. Free for developers, forever.',
  },
  steps: {
    heading: 'How it works',
    items: [
      {
        title: 'Sign up with your email',
        body: 'We email you a private link to your work test. Start it whenever you have an hour.',
      },
      {
        title: 'Take the task',
        body: '45 minutes, any AI tools. You get an incomplete brief and a few runs of the old code it describes. Find out what that code really does, then rebuild it. Hidden tests score your code.',
      },
      {
        title: 'Record a voice note',
        body: 'Up to three minutes, in English, on how you approached the task. Then fill in a short profile.',
      },
      {
        title: 'Employers contact you',
        body: 'From January 2027, employers see your score, your code and your voice note, and contact you through Authentyc. Authentyc takes no cut of your pay.',
      },
    ],
  },
  points: {
    heading: 'Why this test is different',
    items: [
      {
        title: 'Made for the AI era',
        body: 'Using AI is allowed and expected. The task rewards what AI alone tends to miss: finding out what is really needed, then checking the result.',
      },
      {
        title: 'Your work speaks, not your CV',
        body: 'No degree filters and no keyword matching. Employers see your actual code and hear you explain it.',
      },
      {
        title: 'Your best submission counts',
        body: 'You can submit up to three times. Each resubmission costs a little, and your best score is the one employers see.',
      },
    ],
  },
  notice: {
    title: 'Beware of job scams',
    body: 'Authentyc never asks for fees, deposits or bank details, and never offers work that requires you to travel abroad. Every job here is remote. If someone claiming to be from Authentyc asks for any of these, it is a scam. Report it to hello@authentyc.ai.',
  },
  faq: {
    heading: 'Questions',
    items: [
      {
        title: 'Is it really free?',
        body: 'Yes. Developers never pay anything. Employers pay to contact developers.',
      },
      { title: 'Do I have to relocate?', body: 'No. Every job on Authentyc is remote.' },
      {
        title: 'How do I get paid?',
        body: 'You agree pay and payment method directly with the employer. Authentyc takes no cut.',
      },
      {
        title: 'Who can join?',
        body: 'Developers aged 18 or over who can work in English. We are starting in Indonesia, but developers from most countries can join. For now we cannot accept developers who live in the EU, the EEA or the UK.',
      },
      {
        title: 'Can I use AI?',
        body: 'Yes, any AI tools: chatbots, coding agents, anything. That is the point. Your agent can even call the test’s API itself.',
      },
      {
        title: 'When will I get work?',
        body: 'We cannot promise work. The first employers start viewing profiles in January 2027.',
      },
      {
        title: 'Can I retake the test?',
        body: 'Not for now. Everyone takes the test once, so that scores stay comparable.',
      },
    ],
  },
  form: {
    heading: 'Take the work test',
    body: 'Free. We email you the link to your test right away. Set aside an hour.',
    email: 'Email',
    emailPlaceholder: 'you@example.com',
    country: 'Country you live in',
    choose: 'Choose one',
    consent: {
      before: 'I am 18 or over, I agree to the ',
      link: 'privacy policy',
      href: '/privacy',
      after: ', and I agree to emails from Authentyc.',
    },
    submit: 'Send me the test',
    submitting: 'Sending…',
    success: 'Check your email: your test link is on its way. Look in spam too.',
    ...formErrors,
  },
  footer,
};

export const DEVELOPER_COPY_ID: Copy = {
  lang: 'id',
  side: 'developer',
  links: [
    { href: '/developers', label: 'English', lang: 'en' },
    { href: '/', label: 'Untuk perusahaan' },
  ],
  hero: {
    eyebrow: 'Gratis untuk developer · Tes kerja sudah dibuka',
    title: 'AI bisa menulis kode. Tunjukkan nilai tambahmu.',
    subtitle:
      'Kerjakan satu tugas 45 menit dengan AI apa pun yang kamu suka. Tes tersembunyi menilai kodemu, dan kamu melihat perbandingannya dengan AI saja. Skor, kode, dan pesan suara singkatmu menjadi profil yang bisa ditemukan perusahaan yang mencari developer remote. Gratis untuk developer, selamanya.',
  },
  steps: {
    heading: 'Cara kerjanya',
    items: [
      {
        title: 'Daftar dengan email',
        body: 'Kami kirim link pribadi ke tes kerjamu. Mulai kapan saja saat kamu punya waktu satu jam.',
      },
      {
        title: 'Kerjakan tugasnya',
        body: '45 menit, boleh pakai AI apa pun. Kamu dapat brief yang sengaja tidak lengkap dan beberapa kesempatan menjalankan kode lama yang dijelaskannya. Cari tahu apa yang sebenarnya dilakukan kode itu, lalu buat ulang. Tes tersembunyi menilai kodemu.',
      },
      {
        title: 'Rekam pesan suara',
        body: 'Maksimal tiga menit, dalam bahasa Inggris: jelaskan caramu mengerjakan tugas. Lalu isi profil singkat.',
      },
      {
        title: 'Perusahaan menghubungimu',
        body: 'Mulai Januari 2027, perusahaan melihat skor, kode, dan pesan suaramu, lalu menghubungimu lewat Authentyc. Authentyc tidak memotong gajimu.',
      },
    ],
  },
  points: {
    heading: 'Kenapa tes ini berbeda',
    items: [
      {
        title: 'Dibuat untuk era AI',
        body: 'Memakai AI boleh, bahkan diharapkan. Yang dinilai adalah hal yang sering terlewat oleh AI: mencari tahu apa yang sebenarnya dibutuhkan, lalu memeriksa hasilnya.',
      },
      {
        title: 'Hasil kerjamu yang bicara',
        body: 'Tidak ada filter ijazah atau pencocokan kata kunci CV. Perusahaan melihat kodemu yang asli dan mendengar penjelasanmu.',
      },
      {
        title: 'Skor terbaikmu yang dihitung',
        body: 'Kamu bisa mengirim jawaban sampai tiga kali. Setiap kiriman ulang sedikit mengurangi skor, dan skor terbaikmu yang dilihat perusahaan.',
      },
    ],
  },
  notice: {
    title: 'Hati-hati penipuan lowongan kerja',
    body: 'Authentyc tidak pernah meminta biaya, deposit, atau data rekening, dan tidak pernah menawarkan kerja yang mengharuskanmu berangkat ke luar negeri. Semua pekerjaan di sini remote. Jika ada yang mengaku dari Authentyc dan meminta hal-hal itu, itu penipuan. Laporkan ke hello@authentyc.ai.',
  },
  faq: {
    heading: 'Pertanyaan umum',
    items: [
      {
        title: 'Apakah benar gratis?',
        body: 'Ya. Developer tidak pernah membayar apa pun. Yang membayar adalah perusahaan yang ingin menghubungi developer.',
      },
      {
        title: 'Apakah saya harus pindah ke luar negeri?',
        body: 'Tidak. Semua pekerjaan di Authentyc remote.',
      },
      {
        title: 'Bagaimana saya dibayar?',
        body: 'Gaji dan cara pembayaran kamu sepakati langsung dengan perusahaan. Authentyc tidak mengambil potongan dari gajimu.',
      },
      {
        title: 'Siapa yang bisa mendaftar?',
        body: 'Developer berusia minimal 18 tahun yang bisa bekerja dalam bahasa Inggris. Kami mulai dari Indonesia, tetapi developer dari sebagian besar negara bisa ikut. Untuk sementara kami belum bisa menerima developer yang tinggal di Uni Eropa, EEA, atau Inggris.',
      },
      {
        title: 'Boleh pakai AI?',
        body: 'Boleh, AI apa pun: chatbot, coding agent, apa saja. Justru itu intinya. Agent-mu bahkan bisa memanggil API tesnya sendiri.',
      },
      {
        title: 'Kapan saya dapat kerja?',
        body: 'Kami belum bisa menjanjikan pekerjaan. Perusahaan pertama mulai melihat profil pada Januari 2027.',
      },
      {
        title: 'Bisakah saya mengulang tes?',
        body: 'Untuk sekarang belum. Setiap orang mengerjakan tes satu kali, supaya skornya bisa dibandingkan dengan adil.',
      },
    ],
  },
  form: {
    heading: 'Ikuti tes kerja',
    body: 'Gratis. Link tesmu langsung kami kirim lewat email. Siapkan waktu satu jam.',
    email: 'Email',
    emailPlaceholder: 'nama@email.com',
    country: 'Negara tempat tinggal',
    choose: 'Pilih salah satu',
    consent: {
      before: 'Saya berusia minimal 18 tahun, setuju dengan ',
      link: 'kebijakan privasi',
      href: '/privacy#id',
      after: ', dan bersedia menerima email dari Authentyc.',
    },
    submit: 'Kirim link tesnya',
    submitting: 'Mengirim…',
    success: 'Cek emailmu: link tes sedang dikirim. Cek juga folder spam.',
    invalid: 'Periksa kembali isian formulir, lalu coba lagi.',
    rateLimited: 'Terlalu banyak percobaan. Coba lagi dalam satu jam.',
    error: 'Terjadi kesalahan. Coba lagi, atau kirim email ke hello@authentyc.ai.',
  },
  footer: { privacy: 'Privasi', terms: 'Ketentuan', contact: 'Kontak' },
};

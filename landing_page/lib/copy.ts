/**
 * Landing page copy: employers in English (/), developers in English (/developers) and
 * Bahasa Indonesia (/id), and LeetVibeCode in English (/ on its own host, /lvc here) and
 * Bahasa Indonesia (/lvc/id). The rest of LeetVibeCode's texts are in lib/lvc/strings.ts.
 */

import { LVC_URL, type Site } from '@/lib/constants';

type Item = { title: string; body: string };
export type Lang = 'en' | 'id';

export interface Copy {
  lang: Lang;
  side: 'employer' | 'developer';
  /** Where developers sign up; Authentyc unless set. */
  site?: Site;
  /** The name in the header; Authentyc unless set. */
  brand?: string;
  /** Header links to the other pages; `lang` marks a link to another language. */
  links: { href: string; label: string; lang?: Lang }[];
  hero: { eyebrow: string; title: string; subtitle: string; cta?: { label: string; href: string; note: string; more: { label: string; href: string } } };
  /** A page that opens with a game: `beside` stands next to the hero, and the sign-up gets this section below it. */
  challenge?: Item & { beside: Item };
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
        body: 'Developers can join from most countries, and we are recruiting our first cohort in Indonesia, one hour behind Singapore. Every profile will show expected monthly pay and availability up front.',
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
        title: 'Where do the developers come from?',
        body: 'Developers sign up on Authentyc or play on LeetVibeCode, our free coding-challenge site. Both run the same challenges. You see only developers who have switched on open to work.',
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
    { href: `${LVC_URL}/#leaderboard`, label: 'Leaderboard' },
    { href: '/', label: 'For employers' },
    { href: '/id', label: 'Bahasa Indonesia', lang: 'id' },
  ],
  hero: {
    eyebrow: 'Free for developers · The work test is open',
    title: 'AI can write code. Show employers what you add.',
    subtitle:
      'Take one 45-minute LeetVibeCode challenge with any AI tools you like. Hidden tests score your code, and you see how it compares with AI alone. Then switch on open to work: your score, your code and a short voice note become a profile that remote employers can find. Free for developers, forever.',
  },
  steps: {
    heading: 'How it works',
    items: [
      {
        title: 'Sign up with your email',
        body: 'We email you a private link to your work test. Start it whenever you have an hour.',
      },
      {
        title: 'Take the challenge',
        body: '45 minutes, any AI tools. You get an incomplete brief and a few runs of the old code it describes. Find out what that code really does, then rebuild it. Hidden tests score your code out of 100.',
      },
      {
        title: 'Switch on open to work',
        body: 'Record a voice note of up to three minutes, in English, on how you approached the task, and fill in a short profile.',
      },
      {
        title: 'Employers contact you',
        body: 'We plan to open Authentyc to employers in January 2027. They will see your score, your code and your voice note, and contact you through Authentyc. Authentyc takes no cut of your pay.',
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
        body: 'We cannot promise work. We plan to let the first employers view profiles in January 2027.',
      },
      {
        title: 'What is LeetVibeCode?',
        body: 'Our free coding-challenge site for AI-native developers. Your work test is a LeetVibeCode challenge, so you can also put your score on its public leaderboard under a nickname, if you like.',
      },
      {
        title: 'Can I retake the test?',
        body: 'Not for now. Everyone takes the test once, so that scores stay comparable. New challenges are coming.',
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
    { href: `${LVC_URL}/#leaderboard`, label: 'Papan peringkat' },
    { href: '/developers', label: 'English', lang: 'en' },
    { href: '/', label: 'Untuk perusahaan' },
  ],
  hero: {
    eyebrow: 'Gratis untuk developer · Tes kerja sudah dibuka',
    title: 'AI bisa menulis kode. Tunjukkan nilai tambahmu.',
    subtitle:
      'Kerjakan satu tantangan LeetVibeCode 45 menit dengan AI apa pun yang kamu suka. Tes tersembunyi menilai kodemu, dan kamu melihat perbandingannya dengan AI saja. Lalu aktifkan "open to work": skormu, kodemu, dan pesan suara singkatmu menjadi profil yang bisa ditemukan perusahaan yang mencari developer remote. Gratis untuk developer, selamanya.',
  },
  steps: {
    heading: 'Cara kerjanya',
    items: [
      {
        title: 'Daftar dengan email',
        body: 'Kami kirim link pribadi ke tes kerjamu. Mulai kapan saja saat kamu punya waktu satu jam.',
      },
      {
        title: 'Kerjakan tantangannya',
        body: '45 menit, boleh pakai AI apa pun. Kamu dapat brief yang sengaja tidak lengkap dan beberapa kesempatan menjalankan kode lama yang dijelaskannya. Cari tahu apa yang sebenarnya dilakukan kode itu, lalu buat ulang. Tes tersembunyi menilai kodemu dengan skala 0 sampai 100.',
      },
      {
        title: 'Aktifkan "open to work"',
        body: 'Rekam pesan suara maksimal tiga menit, dalam bahasa Inggris: jelaskan caramu mengerjakan tugas. Lalu isi profil singkat.',
      },
      {
        title: 'Perusahaan menghubungimu',
        body: 'Kami berencana membuka Authentyc untuk perusahaan pada Januari 2027. Mereka akan melihat skor, kode, dan pesan suaramu, lalu menghubungimu lewat Authentyc. Authentyc tidak memotong gajimu.',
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
        body: 'Kami belum bisa menjanjikan pekerjaan. Kami berencana membuka profil untuk perusahaan pertama pada Januari 2027.',
      },
      {
        title: 'Apa itu LeetVibeCode?',
        body: 'Situs tantangan coding gratis kami untuk developer AI-native. Tes kerjamu adalah tantangan LeetVibeCode, jadi kamu juga bisa memasang skormu di papan peringkat publiknya dengan nama panggilan, kalau kamu mau.',
      },
      {
        title: 'Bisakah saya mengulang tes?',
        body: 'Untuk sekarang belum. Setiap orang mengerjakan tes satu kali, supaya skornya bisa dibandingkan dengan adil. Tantangan-tantangan baru akan segera hadir.',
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

export const LVC_COPY: Copy = {
  lang: 'en',
  side: 'developer',
  site: 'lvc',
  brand: 'LeetVibeCode',
  links: [
    { href: '/lvc/problems', label: 'Practice' },
    { href: '#leaderboard', label: 'Leaderboard' },
  ],
  hero: {
    eyebrow: 'A free puzzle for people who code with AI',
    title: 'This old machine has a secret. Can you find it?',
    subtitle:
      'Give it an input and see what it does. When you know its secret rules, tell the AI in plain words. The AI writes the code, and hidden tests check it.',
    cta: {
      // On a day with a new problem, app/lvc/page.tsx opens that one. The elevator's inputs are plain numbers.
      label: 'Play The Hotel Elevator',
      href: '/lvc/problems/hotel-elevator',
      note: 'Free, no sign-up, and you write no code.',
      more: { label: 'All problems', href: '/lvc/problems' },
    },
  },
  challenge: {
    title: 'Can you beat AI alone?',
    body: 'Solve a coding challenge with any AI you like, agents included. The brief is incomplete and the old code has undocumented quirks, so you probe it with a few runs before you build. Hidden tests score your code out of 100, and you see it next to what an AI coding agent scores working alone. The scored challenge is separate from the practice problems: your own AI tools, 45 minutes, one try.',
    beside: {
      title: 'Practice first, no sign-up',
      body: 'A robot vacuum, a hotel elevator, an arcade scoreboard: old systems with rules that nobody wrote down. Find the rules, then explain them to an AI that writes the code. Everyone gets the same AI, and you see how an AI agent did on the same problem.',
    },
  },
  steps: {
    heading: 'How the scored challenge works',
    items: [
      {
        title: 'Sign up with your email',
        body: 'We email you a private link to your challenge. Start it whenever you have an hour.',
      },
      {
        title: 'Probe, then build',
        body: '45 minutes, a limited number of runs of the old code, and up to three submissions. Use chatbots, coding agents or your own scripts: your agent can call the challenge’s API itself.',
      },
      {
        title: 'See your score next to AI alone',
        body: 'Hidden tests score your best submission out of 100, next to what AI alone scores on the same challenge.',
      },
      {
        title: 'Join the leaderboard',
        body: 'If you like, pick a nickname to put your score on the public leaderboard. Your name and email address stay private.',
      },
    ],
  },
  points: {
    heading: 'What makes it different',
    items: [
      {
        title: 'The brief leaves things out',
        body: 'As in real work, the missing details are in old code you can run only a few times. Choosing what to test is the skill.',
      },
      {
        title: 'Scored by tests, not by AI',
        body: 'Fixed hidden tests score the code. No AI judges you, and nothing guesses at your personality.',
      },
      {
        title: 'Your score is yours',
        body: 'Only you see your result, unless you pick a nickname for the leaderboard. You can take yourself off it at any time.',
      },
    ],
  },
  faq: {
    heading: 'Questions',
    items: [
      { title: 'Is it free?', body: 'Yes, always. There are no prizes: you play for the score.' },
      {
        title: 'Can I use AI?',
        body: 'Yes. In the scored challenge, any AI: chatbots, coding agents, anything. That is the point. The practice problems come with a built-in AI, the same one for every player.',
      },
      {
        title: 'Who can play?',
        body: 'Anyone aged 18 or over, from anywhere except the EU, the EEA, the UK and countries under comprehensive US sanctions.',
      },
      {
        title: 'Who sees my results?',
        body: 'Only you, unless you pick a nickname: the leaderboard then shows it with your score and the date. You can take yourself off it at any time.',
      },
      {
        title: 'Can I play again?',
        body: 'The scored challenge is once per person for now, so that scores stay comparable. The practice problems need no sign-up; you play each one once, and the free built-in AI has a daily limit.',
      },
      {
        title: 'Who runs LeetVibeCode?',
        body: 'Authentyc. Neither ever asks you for fees, deposits or bank details.',
      },
    ],
  },
  form: {
    heading: 'Take the challenge',
    body: 'Free. We email you your challenge link right away. Set aside an hour.',
    email: 'Email',
    emailPlaceholder: 'you@example.com',
    country: 'Country you live in',
    choose: 'Choose one',
    consent: {
      before: 'I am 18 or over, I agree to the ',
      link: 'privacy policy',
      href: '/privacy',
      after: ', and I agree to emails from LeetVibeCode.',
    },
    submit: 'Send me the challenge',
    submitting: 'Sending…',
    success: 'Check your email: your challenge link is on its way. Look in spam too.',
    ...formErrors,
  },
  footer,
};

export const LVC_COPY_ID: Copy = {
  lang: 'id',
  side: 'developer',
  site: 'lvc',
  brand: 'LeetVibeCode',
  links: [
    { href: '/lvc/id/problems', label: 'Latihan' },
    { href: '#leaderboard', label: 'Papan peringkat' },
  ],
  hero: {
    eyebrow: 'Teka-teki gratis buat kamu yang ngoding pakai AI',
    title: 'Mesin tua ini punya rahasia. Bisa menemukannya?',
    subtitle:
      'Beri input, lalu lihat hasilnya. Kalau aturan rahasianya sudah ketemu, jelaskan ke AI dengan kata-kata biasa. AI yang menulis kodenya, lalu tes tersembunyi memeriksanya.',
    cta: {
      label: 'Coba soal lift hotel',
      href: '/lvc/id/problems/hotel-elevator',
      note: 'Gratis, tanpa daftar, dan kamu tidak perlu menulis kode.',
      more: { label: 'Semua soal', href: '/lvc/id/problems' },
    },
  },
  challenge: {
    title: 'Kamu bisa mengalahkan AI yang bekerja sendirian?',
    body: 'Selesaikan satu tantangan coding dengan AI apa pun yang kamu suka, termasuk agent. Brief-nya sengaja tidak lengkap dan kode lamanya punya kebiasaan aneh yang tidak tercatat di mana pun, jadi kamu menguji kode itu dulu dengan beberapa run sebelum membuat versimu. Tes tersembunyi menilai kodemu dari 0 sampai 100, dan kamu bisa membandingkannya dengan skor coding agent AI yang bekerja sendirian. Tantangan berskor ini terpisah dari soal latihan: pakai AI-mu sendiri, 45 menit, satu kesempatan. Halaman tantangannya berbahasa Inggris.',
    beside: {
      title: 'Latihan dulu, tanpa daftar',
      body: 'Robot penyedot debu, lift hotel, papan skor arcade: sistem lama dengan aturan yang tidak pernah ditulis. Temukan aturannya, lalu jelaskan ke AI yang menulis kodenya. Semua orang memakai AI yang sama, dan kamu bisa melihat hasil pemain AI di soal yang sama.',
    },
  },
  steps: {
    heading: 'Cara kerja tantangan berskor',
    items: [
      {
        title: 'Daftar dengan email',
        body: 'Kami kirim link pribadi untuk tantanganmu lewat email. Mulai kapan saja saat kamu punya waktu satu jam.',
      },
      {
        title: 'Uji dulu, baru buat',
        body: '45 menit, jatah run kode lama yang terbatas, dan maksimal tiga kali submit. Pakai chatbot, coding agent, atau script buatanmu: agent-mu bisa memanggil API tantangannya sendiri.',
      },
      {
        title: 'Bandingkan skormu dengan AI',
        body: 'Tes tersembunyi menilai submit terbaikmu dari 0 sampai 100. Di sampingnya ada skor AI yang bekerja sendirian di tantangan yang sama.',
      },
      {
        title: 'Masuk papan peringkat',
        body: 'Kalau mau, pilih nama panggilan untuk memasang skormu di papan peringkat publik. Nama dan alamat email-mu tetap rahasia.',
      },
    ],
  },
  points: {
    heading: 'Yang bikin beda',
    items: [
      {
        title: 'Brief-nya tidak menyebut semuanya',
        body: 'Seperti di pekerjaan sungguhan, detail yang hilang ada di kode lama yang cuma bisa kamu jalankan beberapa kali. Memilih apa yang diuji, itulah keahliannya.',
      },
      {
        title: 'Dinilai oleh tes, bukan oleh AI',
        body: 'Kodemu dinilai oleh tes tersembunyi yang tidak berubah-ubah. Tidak ada AI yang menghakimimu, dan tidak ada yang menebak-nebak kepribadianmu.',
      },
      {
        title: 'Skormu milikmu',
        body: 'Cuma kamu yang melihat hasilmu, kecuali kamu memilih nama panggilan untuk papan peringkat. Kamu bisa keluar dari sana kapan saja.',
      },
    ],
  },
  faq: {
    heading: 'Pertanyaan umum',
    items: [
      { title: 'Apakah gratis?', body: 'Ya, selalu. Tidak ada hadiah: kamu bermain demi skornya.' },
      {
        title: 'Boleh pakai AI?',
        body: 'Boleh. Di tantangan berskor, AI apa pun: chatbot, coding agent, apa saja. Justru itu intinya. Soal latihan sudah punya AI bawaan, yang sama untuk semua pemain.',
      },
      {
        title: 'Siapa yang boleh ikut?',
        body: 'Siapa pun yang berusia 18 tahun ke atas, dari mana saja kecuali Uni Eropa, EEA, Inggris, dan negara yang terkena sanksi menyeluruh Amerika Serikat.',
      },
      {
        title: 'Siapa yang melihat hasilku?',
        body: 'Cuma kamu, kecuali kamu memilih nama panggilan: papan peringkat akan menampilkannya bersama skor dan tanggalnya. Kamu bisa keluar dari papan peringkat kapan saja.',
      },
      {
        title: 'Bisa main lagi?',
        body: 'Untuk sekarang, tantangan berskor cuma sekali per orang, supaya skornya bisa dibandingkan. Soal latihan tidak perlu daftar; tiap soal dimainkan sekali, dan AI bawaan yang gratis punya batas harian.',
      },
      {
        title: 'Siapa yang menjalankan LeetVibeCode?',
        body: 'Authentyc. LeetVibeCode dan Authentyc tidak pernah meminta biaya, deposit, atau data rekening darimu.',
      },
    ],
  },
  form: {
    heading: 'Ikuti tantangannya',
    body: 'Gratis. Link tantanganmu langsung kami kirim lewat email. Siapkan waktu satu jam.',
    email: 'Email',
    emailPlaceholder: 'nama@email.com',
    country: 'Negara tempat tinggal',
    choose: 'Pilih salah satu',
    consent: {
      before: 'Saya berusia 18 tahun ke atas, setuju dengan ',
      link: 'kebijakan privasi',
      href: '/privacy#id',
      after: ', dan bersedia menerima email dari LeetVibeCode.',
    },
    submit: 'Minta link tantangan',
    submitting: 'Mengirim…',
    success: 'Cek email-mu: link tantanganmu sedang dikirim. Cek juga folder spam.',
    invalid: DEVELOPER_COPY_ID.form.invalid,
    rateLimited: DEVELOPER_COPY_ID.form.rateLimited,
    error: DEVELOPER_COPY_ID.form.error,
  },
  footer: DEVELOPER_COPY_ID.footer,
};

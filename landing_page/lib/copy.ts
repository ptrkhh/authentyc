/**
 * Landing page copy: English for employers (/), Bahasa Indonesia for workers (/id).
 */

import type { EMPLOYER_COUNTRIES, JOB_ROLES } from '@/lib/utils/validation';

type Item = { title: string; body: string };

export interface Copy {
  lang: 'en' | 'id';
  side: 'employer' | 'worker';
  switchLink: { href: string; lang: 'en' | 'id'; label: string };
  hero: { eyebrow: string; title: string; subtitle: string };
  steps: { heading: string; items: Item[] };
  roles: { heading: string; items: Item[] };
  notice?: Item;
  faq: { heading: string; items: Item[] };
  form: {
    heading: string;
    body: string;
    email: string;
    emailPlaceholder: string;
    choose: string;
    role: string;
    roleOptions: Record<(typeof JOB_ROLES)[number], string>;
    country?: { label: string; options: Record<(typeof EMPLOYER_COUNTRIES)[number], string> };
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

export const EMPLOYER_COPY: Copy = {
  lang: 'en',
  side: 'employer',
  switchLink: { href: '/id', lang: 'id', label: 'Cari kerja remote? Daftar di sini' },
  hero: {
    eyebrow: 'Early access · First verified profiles in January 2027',
    title: 'Indonesian remote talent, with the skills already proven.',
    subtitle:
      'Every worker on Authentyc takes a real work test before you see them. You read their written English, hear a short voice recording and check their test results, then decide who to contact.',
  },
  steps: {
    heading: 'How it works',
    items: [
      {
        title: 'They take a real work test',
        body: 'Virtual assistants and support staff answer a tricky client email and record a voice message in English. Developers finish a coding task with AI tools, and our servers run hidden tests on their code.',
      },
      {
        title: 'You see the work itself',
        body: 'No AI ranking and no personality scores. You get the actual email, the recording and the test results, and you judge them yourself.',
      },
      {
        title: 'You contact who you like',
        body: 'Message any verified worker and agree terms with them directly. Authentyc is not an agency and takes no cut of their pay.',
      },
    ],
  },
  roles: {
    heading: 'Roles in the first cohort',
    items: [
      { title: 'Virtual assistants', body: 'Inbox and calendar management, research, data entry and admin.' },
      {
        title: 'Customer support',
        body: 'Email and chat support in English. Jakarta is one hour behind Singapore and three to four hours behind Sydney.',
      },
      { title: 'Developers', body: 'Web developers who work with AI coding tools, tested on a real codebase.' },
    ],
  },
  faq: {
    heading: 'Questions',
    items: [
      {
        title: 'What will it cost?',
        body: 'Joining the early-access list is free. When profiles open in January 2027, contacting workers will cost US$49 for 30 days, with no automatic renewal. Workers never pay anything.',
      },
      {
        title: 'Do you employ the workers?',
        body: 'No. You hire or contract workers directly and set the terms with them. We test skills and show you the results.',
      },
      {
        title: 'Do you use AI to rank candidates?',
        body: 'No. We do not rank people or infer personality. Developer code is checked by automated tests with fixed pass criteria; everything else you judge yourself.',
      },
      {
        title: 'Where do you operate?',
        body: 'We serve businesses in Singapore, Australia and the United States first, and cannot serve businesses based in the EU or EEA yet. Every role is remote: workers stay in Indonesia.',
      },
    ],
  },
  form: {
    heading: 'Get early access',
    body: 'Free to join. We will email you when the first verified profiles are ready.',
    email: 'Work email',
    emailPlaceholder: 'you@company.com',
    choose: 'Choose one',
    role: "Role you're hiring for",
    roleOptions: {
      virtual_assistant: 'Virtual assistant',
      customer_support: 'Customer support',
      developer: 'Developer',
      other: 'Something else',
    },
    country: {
      label: 'Where your business is based',
      options: {
        SG: 'Singapore',
        AU: 'Australia',
        US: 'United States',
        OTHER: 'Somewhere else (not EU/EEA)',
      },
    },
    consent: {
      before: 'I agree to the ',
      link: 'privacy policy',
      href: '/privacy',
      after: ' and to emails about Authentyc early access.',
    },
    submit: 'Join the early-access list',
    submitting: 'Joining…',
    success: "You're on the list. We'll email you when the first verified profiles are ready in January 2027.",
    invalid: 'Please check the form and try again.',
    rateLimited: 'Too many attempts. Please try again in an hour.',
    error: 'Something went wrong. Please try again, or email hello@authentyc.ai.',
  },
  footer: { privacy: 'Privacy', terms: 'Terms', contact: 'Contact' },
};

export const WORKER_COPY: Copy = {
  lang: 'id',
  side: 'worker',
  switchLink: { href: '/', lang: 'en', label: 'Hiring? English site' },
  hero: {
    eyebrow: 'Gelombang pertama · Tes dimulai pertengahan Desember 2026',
    title: 'Buktikan skill-mu sekali. Dapat kerja remote dari perusahaan luar negeri.',
    subtitle:
      'Kerjakan satu tes kerja online, dapatkan profil terverifikasi, lalu perusahaan di Singapura, Australia, dan Amerika bisa menghubungimu langsung. Kamu tetap bekerja dari Indonesia. Gratis untuk pekerja, selamanya.',
  },
  steps: {
    heading: 'Cara kerjanya',
    items: [
      {
        title: 'Daftar dengan email',
        body: 'Pilih bidang kerjamu. Kami mengirim tes lewat email secara bertahap mulai pertengahan Desember 2026.',
      },
      {
        title: 'Kerjakan tes kerja',
        body: 'Asisten virtual dan customer support membalas email dari klien dan merekam pesan suara singkat dalam bahasa Inggris. Developer menyelesaikan tugas coding dengan bantuan AI.',
      },
      {
        title: 'Profilmu terverifikasi',
        body: 'Perusahaan melihat hasil kerjamu yang asli: balasan email, rekaman suara, dan hasil tes. Tidak ada ranking atau penilaian kepribadian oleh AI.',
      },
      {
        title: 'Perusahaan menghubungimu',
        body: 'Kamu berbicara dan bersepakat langsung dengan perusahaannya. Authentyc tidak memotong gajimu.',
      },
    ],
  },
  roles: {
    heading: 'Bidang kerja gelombang pertama',
    items: [
      { title: 'Asisten virtual', body: 'Mengelola email dan jadwal, riset, input data, dan administrasi.' },
      { title: 'Customer support', body: 'Melayani pelanggan lewat email dan chat dalam bahasa Inggris.' },
      {
        title: 'Developer',
        body: 'Web developer yang terbiasa memakai AI coding tools seperti Copilot, Cursor, atau Claude Code.',
      },
    ],
  },
  notice: {
    title: 'Hati-hati penipuan lowongan kerja',
    body: 'Authentyc tidak pernah meminta biaya, deposit, atau data rekening, dan tidak pernah menawarkan kerja yang mengharuskanmu berangkat ke luar negeri. Semua pekerjaan di sini remote dari Indonesia. Jika ada yang mengaku dari Authentyc dan meminta hal-hal itu, itu penipuan. Laporkan ke hello@authentyc.ai.',
  },
  faq: {
    heading: 'Pertanyaan umum',
    items: [
      {
        title: 'Apakah benar gratis?',
        body: 'Ya. Pekerja tidak pernah membayar apa pun. Yang membayar adalah perusahaan yang ingin menghubungi pekerja.',
      },
      {
        title: 'Apakah saya harus pindah ke luar negeri?',
        body: 'Tidak. Semua pekerjaan di Authentyc remote, dan kamu bekerja dari Indonesia.',
      },
      {
        title: 'Bagaimana saya dibayar?',
        body: 'Gaji dan cara pembayaran kamu sepakati langsung dengan perusahaan. Authentyc tidak mengambil potongan dari gajimu.',
      },
      {
        title: 'Siapa yang bisa mendaftar?',
        body: 'Kamu berusia minimal 18 tahun, tinggal di Indonesia, dan bisa bekerja dalam bahasa Inggris. Tesnya menunjukkan bahasa Inggrismu apa adanya, jadi tidak perlu sempurna.',
      },
      {
        title: 'Kapan saya dapat kerja?',
        body: 'Kami belum bisa menjanjikan pekerjaan. Perusahaan gelombang pertama mulai melihat profil pada Januari 2027.',
      },
    ],
  },
  form: {
    heading: 'Daftar gelombang pertama',
    body: 'Gratis. Kami mengirim tes kerja lewat email mulai pertengahan Desember 2026.',
    email: 'Email',
    emailPlaceholder: 'nama@email.com',
    choose: 'Pilih salah satu',
    role: 'Bidang kerja',
    roleOptions: {
      virtual_assistant: 'Asisten virtual',
      customer_support: 'Customer support',
      developer: 'Developer',
      other: 'Lainnya',
    },
    consent: {
      before: 'Saya berusia minimal 18 tahun, setuju dengan ',
      link: 'kebijakan privasi',
      href: '/privacy#id',
      after: ', dan bersedia menerima email dari Authentyc.',
    },
    submit: 'Daftar sekarang',
    submitting: 'Mendaftar…',
    success:
      'Kamu sudah terdaftar! Kami akan mengirim tes kerja lewat email mulai pertengahan Desember 2026. Cek juga folder spam.',
    invalid: 'Periksa kembali isian formulir, lalu coba lagi.',
    rateLimited: 'Terlalu banyak percobaan. Coba lagi dalam satu jam.',
    error: 'Terjadi kesalahan. Coba lagi, atau kirim email ke hello@authentyc.ai.',
  },
  footer: { privacy: 'Privasi', terms: 'Ketentuan', contact: 'Kontak' },
};

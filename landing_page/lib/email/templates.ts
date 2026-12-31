/**
 * Email Templates
 *
 * Sign-up emails: English for employers, English or Bahasa Indonesia for developers who sign up
 * on Authentyc, and English for LeetVibeCode players. No user input is interpolated, so the HTML
 * needs no escaping. The only variable is the challenge link, built from a UUID and a base64url
 * signature.
 */

import { COMPANY_INFO, type Site } from '@/lib/constants';

type Lang = 'en' | 'id';

/** Who the email is for. Developers get their challenge link in every email. */
export type Recipient = { side: 'employer' } | { side: 'developer'; site: Site; lang: Lang; testUrl: string };

interface Email {
  subject: string;
  html: string;
  /** The sender, named after the site the developer signed up on. */
  from?: string;
}

function layout(lang: Lang, paragraphs: string[], footer: string, brand: string = COMPANY_INFO.NAME): string {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a1a; max-width: 600px; margin: 0 auto; padding: 20px;">
  <p style="font-size: 20px; font-weight: 700; margin: 0 0 24px;">${brand}</p>
  ${paragraphs.map((p) => `<p>${p}</p>`).join('\n  ')}
  <p style="border-top: 1px solid #e5e7eb; padding-top: 16px; margin-top: 32px; font-size: 13px; color: #6b7280;">${footer}</p>
</body>
</html>`;
}

const EMPLOYER_FOOTER =
  'You received this because you joined the Authentyc early-access list at authentyc.ai. ' +
  'To stop receiving emails and have your data deleted, reply with "delete".';

function linkParagraphs(testUrl: string, button: string, fallback: string): string[] {
  return [
    `<a href="${testUrl}" style="display: inline-block; background: #1a1a1a; color: #ffffff; padding: 12px 20px; border-radius: 6px; text-decoration: none; font-weight: 600;">${button}</a>`,
    `${fallback} <a href="${testUrl}" style="word-break: break-all;">${testUrl}</a>`,
  ];
}

const DEVELOPER_TEXT = {
  en: {
    lang: 'en' as Lang,
    brand: COMPANY_INFO.NAME,
    footer:
      'You received this because you signed up at authentyc.ai. ' +
      'To stop receiving emails and have your data deleted, reply with "delete".',
    scam:
      '<strong>Important:</strong> Authentyc never asks for fees, deposits or bank details, ' +
      'and never offers work that requires you to travel abroad. ' +
      'If someone claiming to be from Authentyc asks for any of these, it is a scam.',
    link: (url: string) => linkParagraphs(url, 'Open your work test', 'If the button does not work, open this link:'),
    welcome: {
      subject: 'Your Authentyc work test',
      intro: [
        'Thanks for signing up to Authentyc. Your work test is ready.',
        'It is a LeetVibeCode challenge: one 45-minute coding task, with any AI tools you like. You get an incomplete brief and a few runs of the old code it describes. Find out what the code really does, then rebuild it. Hidden tests score your code out of 100, and you see it next to what an AI coding agent scores alone. Set aside an hour.',
      ],
      outro: [
        'This link is yours alone, so do not share it. Start whenever you are ready: the clock starts when you press Start, and you can take the test once.',
        'When you finish, switch on open to work: record a voice note of up to three minutes in English and fill in a short profile. From January 2027, employers looking for remote AI-native developers can then see your result, your code and your voice note, and contact you through Authentyc. You can also put your score on the LeetVibeCode leaderboard under a nickname.',
        'Authentyc is free for developers, forever.',
      ],
      signoff: `— The ${COMPANY_INFO.NAME} team`,
    },
    reminder: {
      subject: 'Your Authentyc work test link',
      intro: [
        'Someone (probably you) tried to sign up to Authentyc with this address. You are already signed up, so there is nothing to do.',
        'Here is your work test link again:',
      ],
    },
  },
  id: {
    lang: 'id' as Lang,
    brand: COMPANY_INFO.NAME,
    footer:
      'Kamu menerima email ini karena mendaftar di authentyc.ai. ' +
      'Untuk berhenti menerima email dan menghapus datamu, balas email ini dengan kata "hapus".',
    scam:
      '<strong>Penting:</strong> Authentyc tidak pernah meminta biaya, deposit, atau data rekening, ' +
      'dan tidak pernah menawarkan kerja yang mengharuskanmu berangkat ke luar negeri. ' +
      'Jika ada yang mengaku dari Authentyc dan meminta hal-hal itu, itu penipuan.',
    link: (url: string) => linkParagraphs(url, 'Buka tes kerja', 'Jika tombolnya tidak bisa diklik, buka link ini:'),
    welcome: {
      subject: 'Tes kerja Authentyc-mu sudah siap',
      intro: [
        'Terima kasih sudah mendaftar di Authentyc. Tes kerjamu sudah siap.',
        'Tesnya berupa tantangan LeetVibeCode: satu tugas coding 45 menit, boleh pakai AI apa pun yang kamu suka. Kamu dapat brief yang sengaja tidak lengkap dan beberapa kesempatan menjalankan kode lama yang dijelaskannya. Cari tahu apa yang sebenarnya dilakukan kode itu, lalu buat ulang. Tes tersembunyi menilai kodemu dengan skala 0 sampai 100, dan kamu melihatnya berdampingan dengan skor yang dicapai agent coding AI yang bekerja sendirian. Halaman tesnya berbahasa Inggris. Siapkan waktu satu jam.',
      ],
      outro: [
        'Link ini khusus untukmu, jadi jangan dibagikan. Mulai kapan saja: waktunya baru berjalan saat kamu menekan tombol Start, dan tesnya hanya bisa dikerjakan sekali.',
        'Setelah selesai, aktifkan "open to work": rekam pesan suara maksimal tiga menit dalam bahasa Inggris dan isi profil singkat. Mulai Januari 2027, perusahaan yang mencari developer remote bisa melihat hasilmu, kodemu, dan pesan suaramu, lalu menghubungimu lewat Authentyc. Kamu juga bisa memasang skormu di papan peringkat LeetVibeCode dengan nama panggilan.',
        'Authentyc gratis untuk developer, selamanya.',
      ],
      signoff: `Salam,<br>Tim ${COMPANY_INFO.NAME}`,
    },
    reminder: {
      subject: 'Link tes kerja Authentyc-mu',
      intro: [
        'Ada yang mencoba mendaftar di Authentyc dengan alamat email ini. Kamu sudah terdaftar, jadi tidak perlu mendaftar lagi.',
        'Ini link tes kerjamu:',
      ],
    },
  },
  lvc: {
    lang: 'en' as Lang,
    brand: 'LeetVibeCode',
    footer:
      'You received this because you signed up at leetvibecode.authentyc.ai, which Authentyc runs. ' +
      'To stop receiving emails and have your data deleted, reply with "delete".',
    scam:
      '<strong>Important:</strong> LeetVibeCode and Authentyc never ask for fees, deposits or bank details. ' +
      'If someone claiming to be from either asks for any of these, it is a scam.',
    link: (url: string) => linkParagraphs(url, 'Open your challenge', 'If the button does not work, open this link:'),
    welcome: {
      subject: 'Your LeetVibeCode challenge',
      intro: [
        'Thanks for signing up to LeetVibeCode. Your challenge is ready.',
        'It is one 45-minute coding challenge, with any AI you like, agents included. You get an incomplete brief and a few runs of the old code it describes. Find out what the code really does, then rebuild it. Hidden tests score your code out of 100, and you see it next to what an AI coding agent scores alone. Set aside an hour.',
      ],
      outro: [
        'This link is yours alone, so do not share it. Start whenever you are ready: the clock starts when you press Start, and you can take the challenge once.',
        'When you finish, you can choose a nickname to put your score on the public leaderboard, if you like.',
        'LeetVibeCode is free, with no prizes: you play for the score.',
      ],
      signoff: '— LeetVibeCode, by Authentyc',
    },
    reminder: {
      subject: 'Your LeetVibeCode challenge link',
      intro: [
        'Someone (probably you) tried to sign up to LeetVibeCode with this address. You are already signed up, so there is nothing to do.',
        'Here is your challenge link again:',
      ],
    },
  },
  lvcId: {
    lang: 'id' as Lang,
    brand: 'LeetVibeCode',
    footer:
      'Kamu menerima email ini karena mendaftar di leetvibecode.authentyc.ai, yang dijalankan Authentyc. ' +
      'Untuk berhenti menerima email dan menghapus datamu, balas email ini dengan kata "hapus".',
    scam:
      '<strong>Penting:</strong> LeetVibeCode dan Authentyc tidak pernah meminta biaya, deposit, atau data rekening. ' +
      'Kalau ada yang mengaku dari LeetVibeCode atau Authentyc dan memintanya, itu penipuan.',
    link: (url: string) => linkParagraphs(url, 'Buka tantanganmu', 'Jika tombolnya tidak bisa diklik, buka link ini:'),
    welcome: {
      subject: 'Tantangan LeetVibeCode-mu sudah siap',
      intro: [
        'Terima kasih sudah mendaftar di LeetVibeCode. Tantanganmu sudah siap.',
        'Bentuknya satu tantangan coding 45 menit, boleh pakai AI apa pun yang kamu suka, termasuk agent. Kamu dapat brief yang sengaja tidak lengkap dan beberapa kesempatan menjalankan kode lama yang dijelaskannya. Cari tahu apa yang sebenarnya dilakukan kode itu, lalu buat ulang. Tes tersembunyi menilai kodemu dari 0 sampai 100, dan kamu bisa membandingkannya dengan skor coding agent AI yang bekerja sendirian. Halaman tantangannya berbahasa Inggris. Siapkan waktu satu jam.',
      ],
      outro: [
        'Link ini khusus untukmu, jadi jangan dibagikan. Mulai kapan saja: waktunya baru berjalan saat kamu menekan tombol Start, dan tantangannya hanya bisa dikerjakan sekali.',
        'Setelah selesai, kamu bisa memilih nama panggilan untuk memasang skormu di papan peringkat publik, kalau kamu mau.',
        'LeetVibeCode gratis dan tanpa hadiah: kamu bermain demi skornya.',
      ],
      signoff: 'Salam,<br>LeetVibeCode, dari Authentyc',
    },
    reminder: {
      subject: 'Link tantangan LeetVibeCode-mu',
      intro: [
        'Ada yang mencoba mendaftar di LeetVibeCode dengan alamat email ini (mungkin kamu sendiri). Kamu sudah terdaftar, jadi tidak perlu mendaftar lagi.',
        'Ini link tantanganmu:',
      ],
    },
  },
};

const developerText = (to: Extract<Recipient, { side: 'developer' }>) =>
  DEVELOPER_TEXT[to.site === 'authentyc' ? to.lang : to.lang === 'id' ? 'lvcId' : 'lvc'];

export function getWelcomeEmail(to: Recipient): Email {
  if (to.side === 'employer') {
    return {
      subject: "You're on the Authentyc early-access list",
      html: layout(
        'en',
        [
          'Thanks for joining Authentyc.',
          'We are building a pool of AI-native developers, starting in Indonesia. Each one takes the same kind of timed task, with any AI tools they like, and hidden tests score the code. You will see each score next to what AI managed alone on the same task, plus their code, every run they made and a short voice walkthrough.',
          'Early-access employers get the first profiles in January 2027. We will email you then.',
          'One question, if you have a minute: what kind of developer are you looking for, and roughly when? Just reply to this email.',
          `— The ${COMPANY_INFO.NAME} team`,
        ],
        EMPLOYER_FOOTER
      ),
    };
  }
  const t = developerText(to);
  return {
    from: `${t.brand} <${COMPANY_INFO.EMAIL}>`,
    subject: t.welcome.subject,
    html: layout(
      t.lang,
      [...t.welcome.intro, ...t.link(to.testUrl), ...t.welcome.outro, t.scam, t.welcome.signoff],
      t.footer,
      t.brand
    ),
  };
}

export function getAlreadyRegisteredEmail(to: Recipient): Email {
  if (to.side === 'employer') {
    return {
      subject: "You're already on the Authentyc early-access list",
      html: layout(
        'en',
        [
          'Someone (probably you) tried to join the Authentyc early-access list with this address. You are already on it, so there is nothing to do.',
          'We will email you when the first profiles are ready in January 2027.',
        ],
        EMPLOYER_FOOTER
      ),
    };
  }
  const t = developerText(to);
  return {
    from: `${t.brand} <${COMPANY_INFO.EMAIL}>`,
    subject: t.reminder.subject,
    html: layout(t.lang, [...t.reminder.intro, ...t.link(to.testUrl), t.scam], t.footer, t.brand),
  };
}

/**
 * Email Templates
 *
 * Sign-up emails: English for employers, English or Bahasa Indonesia for developers.
 * No user input is interpolated, so the HTML needs no escaping. The only variable is the
 * work-test link, built from a UUID and a base64url signature.
 */

import { COMPANY_INFO } from '@/lib/constants';

type Lang = 'en' | 'id';

/** Who the email is for. Developers get their work-test link in every email. */
export type Recipient = { side: 'employer' } | { side: 'developer'; lang: Lang; testUrl: string };

interface Email {
  subject: string;
  html: string;
}

function layout(lang: Lang, paragraphs: string[], footer: string): string {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #1a1a1a; max-width: 600px; margin: 0 auto; padding: 20px;">
  <p style="font-size: 20px; font-weight: 700; margin: 0 0 24px;">${COMPANY_INFO.NAME}</p>
  ${paragraphs.map((p) => `<p>${p}</p>`).join('\n  ')}
  <p style="border-top: 1px solid #e5e7eb; padding-top: 16px; margin-top: 32px; font-size: 13px; color: #6b7280;">${footer}</p>
</body>
</html>`;
}

const EMPLOYER_FOOTER =
  'You received this because you joined the Authentyc early-access list at authentyc.ai. ' +
  'To be removed and have your data deleted, reply with "remove".';

function linkParagraphs(testUrl: string, button: string, fallback: string): string[] {
  return [
    `<a href="${testUrl}" style="display: inline-block; background: #1a1a1a; color: #ffffff; padding: 12px 20px; border-radius: 6px; text-decoration: none; font-weight: 600;">${button}</a>`,
    `${fallback} <a href="${testUrl}" style="word-break: break-all;">${testUrl}</a>`,
  ];
}

const DEVELOPER_TEXT = {
  en: {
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
        'It is one 45-minute task, with any AI tools you like: an incomplete brief and a few runs of the old code it describes. Find out what the code really does, then rebuild it. Hidden tests score your code. Afterwards you record a voice note of up to three minutes in English and fill in a short profile. Set aside an hour.',
      ],
      outro: [
        'This link is yours alone, so do not share it. Start whenever you are ready: the clock starts when you press Start, and you can take the test once.',
        'From January 2027, employers looking for remote AI-native developers can see your score, your code and your voice note, and contact you through Authentyc.',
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
        'Tesnya berupa satu tugas 45 menit, boleh pakai AI apa pun: brief yang sengaja tidak lengkap dan beberapa kesempatan menjalankan kode lama yang dijelaskannya. Cari tahu apa yang sebenarnya dilakukan kode itu, lalu buat ulang. Tes tersembunyi menilai kodemu. Setelah itu kamu merekam pesan suara maksimal tiga menit dalam bahasa Inggris dan mengisi profil singkat. Halaman tesnya berbahasa Inggris. Siapkan waktu satu jam.',
      ],
      outro: [
        'Link ini khusus untukmu, jadi jangan dibagikan. Mulai kapan saja: waktunya baru berjalan saat kamu menekan tombol Start, dan tesnya hanya bisa dikerjakan sekali.',
        'Mulai Januari 2027, perusahaan yang mencari developer remote bisa melihat skor, kode, dan pesan suaramu, lalu menghubungimu lewat Authentyc.',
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
};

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
  const t = DEVELOPER_TEXT[to.lang];
  return {
    subject: t.welcome.subject,
    html: layout(
      to.lang,
      [...t.welcome.intro, ...t.link(to.testUrl), ...t.welcome.outro, t.scam, t.welcome.signoff],
      t.footer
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
  const t = DEVELOPER_TEXT[to.lang];
  return {
    subject: t.reminder.subject,
    html: layout(to.lang, [...t.reminder.intro, ...t.link(to.testUrl), t.scam], t.footer),
  };
}

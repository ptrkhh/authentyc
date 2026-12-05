/**
 * Email Templates
 *
 * Signup emails: English for employers, Bahasa Indonesia for workers.
 * No user input is interpolated, so the HTML needs no escaping.
 */

import { COMPANY_INFO } from '@/lib/constants';

type Side = 'employer' | 'worker';

interface Email {
  subject: string;
  html: string;
}

function layout(lang: 'en' | 'id', paragraphs: string[], footer: string): string {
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

const WORKER_FOOTER =
  'Kamu menerima email ini karena mendaftar di authentyc.ai. ' +
  'Untuk berhenti menerima email dan menghapus datamu, balas email ini dengan kata "hapus".';

const WORKER_SCAM_WARNING =
  '<strong>Penting:</strong> Authentyc tidak pernah meminta biaya, deposit, atau data rekening, ' +
  'dan tidak pernah menawarkan kerja yang mengharuskanmu berangkat ke luar negeri. ' +
  'Jika ada yang mengaku dari Authentyc dan meminta hal-hal itu, itu penipuan.';

export function getWelcomeEmail(side: Side): Email {
  if (side === 'employer') {
    return {
      subject: "You're on the Authentyc early-access list",
      html: layout(
        'en',
        [
          'Thanks for joining Authentyc.',
          'We are testing our first cohort of Indonesian remote workers now: virtual assistants, customer support staff and developers who work with AI coding tools. Each one takes a real work test, and you will see their written English, a voice recording and their results before you contact anyone.',
          'Early-access employers get the first verified profiles in January 2027. We will email you then.',
          'One question, if you have a minute: which role are you hiring for, and roughly when? Just reply to this email.',
          `— The ${COMPANY_INFO.NAME} team`,
        ],
        EMPLOYER_FOOTER
      ),
    };
  }
  return {
    subject: 'Kamu sudah terdaftar di Authentyc',
    html: layout(
      'id',
      [
        'Terima kasih sudah mendaftar di Authentyc.',
        'Mulai pertengahan Desember 2026 kami akan mengirim tes kerja ke pendaftar gelombang pertama secara bertahap: membalas email dari klien, merekam suara singkat dalam bahasa Inggris, dan untuk developer, tugas coding dengan bantuan AI. Tesnya online dan bisa dikerjakan kapan saja.',
        'Setelah lulus, kamu mendapat profil terverifikasi yang bisa dilihat perusahaan di Singapura, Australia, dan Amerika yang mencari pekerja remote.',
        'Authentyc gratis untuk pekerja, selamanya.',
        WORKER_SCAM_WARNING,
        `Salam,<br>Tim ${COMPANY_INFO.NAME}`,
      ],
      WORKER_FOOTER
    ),
  };
}

export function getAlreadyRegisteredEmail(side: Side): Email {
  if (side === 'employer') {
    return {
      subject: "You're already on the Authentyc early-access list",
      html: layout(
        'en',
        [
          'Someone (probably you) tried to join the Authentyc early-access list with this address. You are already on it, so there is nothing to do.',
          'We will email you when the first verified profiles are ready in January 2027.',
        ],
        EMPLOYER_FOOTER
      ),
    };
  }
  return {
    subject: 'Kamu sudah terdaftar di Authentyc',
    html: layout(
      'id',
      [
        'Ada yang mencoba mendaftar di Authentyc dengan alamat email ini. Kamu sudah terdaftar, jadi tidak perlu melakukan apa-apa.',
        'Kami akan mengirim tes kerja mulai pertengahan Desember 2026.',
        WORKER_SCAM_WARNING,
      ],
      WORKER_FOOTER
    ),
  };
}

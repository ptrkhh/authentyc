/**
 * Work-test tasks. Instructions are in Indonesian for the worker; the work itself is in English,
 * the language employers will read. Coding tests live in the work_tests table, not here:
 * this repo is public and the hidden tests must stay hidden.
 */

import type { JOB_ROLES } from '@/lib/utils/validation';

export type Task = {
  id: 'va-1' | 'cs-1' | 'dev-1';
  kind: 'text' | 'code';
  title: string;
  brief: string[];
  material: string;
  answerLabel: string;
  voicePrompt: string;
  starter?: string;
};

const VA: Task = {
  id: 'va-1',
  kind: 'text',
  title: 'Tes asisten virtual: email dari klien yang kesal',
  brief: [
    'Kamu adalah asisten virtual Mark, pemilik toko furnitur online di Sydney. Baca emailnya dan catatan di bawahnya, lalu kerjakan dua bagian. Waktunya sekitar 30 menit.',
    'Bagian 1: tulis balasan email untuk Mark dalam bahasa Inggris, sekitar 250 kata atau kurang. Kamu tidak bisa benar-benar mengubah pemesanan, jadi tulis apa yang akan kamu lakukan dan apa yang kamu butuhkan dari Mark.',
    'Bagian 2: rekam pesan suara untuk Mark dalam bahasa Inggris.',
    'Boleh memakai AI untuk membantu menulis, tetapi keputusannya harus keputusanmu sendiri, dan rekamannya harus suaramu sendiri.',
  ],
  material: `From: Mark Ellison
Subject: Singapore trip is a mess

Hi,

On Monday I asked you to move my Singapore trip by a day, because the supplier meeting moved from Thursday to Friday. I just checked: you moved the hotel so it starts on Friday night, but my flight is still on Thursday. So I land on Thursday with nowhere to sleep.

I also still don't have the agenda for the meeting, and Priya from the supplier keeps emailing me about it instead of you.

I'm in workshops all day tomorrow. Tell me exactly what you're doing about the flight, the hotel and Priya, and what you need from me.

Mark

---
What you know:
- The meeting is on Friday at 9:00 am in Singapore.
- Changing the flight costs AUD 120. The only Friday flight leaves Sydney at 6:10 am and lands in Singapore at 11:40 am.
- The hotel has a room for Thursday night for AUD 210.
- You need Mark's OK before spending more than AUD 100.
- Priya's email address is priya@limsupplies.sg.`,
  answerLabel: 'Balasan emailmu untuk Mark (bahasa Inggris)',
  voicePrompt:
    'Rekam pesan suara untuk Mark dalam bahasa Inggris, seperti meninggalkan voicemail: apa yang terjadi, apa yang kamu sarankan, dan apa yang perlu dia setujui.',
};

const CS: Task = {
  id: 'cs-1',
  kind: 'text',
  title: 'Tes customer support: pelanggan yang marah',
  brief: [
    'Kamu bekerja di customer support sebuah toko online di Amerika. Baca email pelanggan dan catatan internal di bawahnya, lalu kerjakan dua bagian. Waktunya sekitar 30 menit.',
    'Bagian 1: tulis balasan email untuk Jessica dalam bahasa Inggris, sekitar 250 kata atau kurang. Ikuti kebijakan toko di catatan internal.',
    'Bagian 2: rekam pesan suara untuk Jessica dalam bahasa Inggris.',
    'Boleh memakai AI untuk membantu menulis, tetapi keputusannya harus keputusanmu sendiri, dan rekamannya harus suaramu sendiri.',
  ],
  material: `From: Jessica Moore
Subject: THIRD time asking - where is my order???

Order #48213. I paid US$18 for express shipping on the 2nd and was promised delivery in 3 business days. It's now the 10th and the tracking hasn't moved since the 4th. Your chat bot keeps sending me the same tracking link.

This was a birthday present for my daughter on Saturday. I want a full refund including shipping, or I'm disputing the charge with my bank today.

Jessica

---
Internal notes:
- Today is Wednesday the 10th.
- The parcel is at the courier's depot in Los Angeles. Its address label was damaged, so the courier needs the address confirmed. Once it is confirmed, the parcel arrives within 2 business days.
- Address on file: 1450 Elm Street, Apt 3B, Denver, CO 80203.
- Policy: you may refund the US$18 express fee on any late express order. You may refund the whole order only if the customer cancels before delivery. You may also give a 15% discount code for a future order.`,
  answerLabel: 'Balasan emailmu untuk Jessica (bahasa Inggris)',
  voicePrompt:
    'Rekam pesan suara untuk Jessica dalam bahasa Inggris: minta maaf, jelaskan apa yang terjadi, dan pilihan apa yang dia punya.',
};

const DEV: Task = {
  id: 'dev-1',
  kind: 'code',
  title: 'Tes developer: menggabungkan kontak ganda',
  brief: [
    'Tulis satu fungsi JavaScript sesuai spesifikasi berbahasa Inggris di bawah. Boleh memakai AI coding tools apa pun, seperti Copilot, Cursor, ChatGPT, atau Claude, sama seperti di pekerjaan sungguhan.',
    'Tempel seluruh kodemu di kotak kode, lalu tekan "Jalankan contoh" untuk mencoba contoh-contohnya sesering yang kamu mau. Saat kamu mengirim, kodemu juga diuji dengan tes tersembunyi. Perusahaan melihat kodemu dan berapa tes yang lolos.',
    'Setelah itu, rekam perkenalan singkat dalam bahasa Inggris.',
  ],
  material: `Write a function mergeContacts(contacts) that merges duplicate contacts.

A small company exported its contacts from three different tools, so the same person often appears more than once. Each contact looks like this:

  { id: "c1", name: "Rina Wijaya", email: "rina@example.com", phone: "0812-3456-7890", updatedAt: "2026-03-01T08:00:00Z" }

All fields are strings. updatedAt is a UTC time in this exact format, so comparing the strings compares the times.

Rules:

1. Clean the values first. Trim spaces from name, email and phone, and lowercase the email. For the phone, keep only the digits, and if they start with 0, replace that 0 with 62 (Indonesia's country code). A phone with fewer than 8 digits after cleaning counts as empty.

2. Two contacts are the same person if they share a non-empty email or a non-empty phone, after cleaning. This is transitive: if A matches B and B matches C, then A, B and C are one person, even if A and C share nothing.

3. Return one object per person: { id, ids, name, email, phone, updatedAt }
   - ids: the ids of all their contacts, in input order. id: the first of those.
   - name, email, phone: the cleaned value from the most recently updated contact whose value is not empty. If two contacts have the same updatedAt, the one later in the input wins. Use "" if no contact has a value.
   - updatedAt: the latest updatedAt among their contacts.

4. Order the people by the position of their first contact in the input.

5. It must handle 10,000 contacts in well under 3 seconds. Our test server is slower than your laptop.

Write plain JavaScript: no TypeScript, import, require or export, and the function must not be async. You may define helper functions.`,
  answerLabel: 'Kode JavaScript-mu',
  voicePrompt:
    'Perkenalkan dirimu dalam bahasa Inggris: pengalamanmu, cara kamu menyelesaikan tugas ini, dan bagaimana kamu memakai AI.',
  starter: 'function mergeContacts(contacts) {\n  \n}\n',
};

export const TASK_FOR_ROLE: Record<(typeof JOB_ROLES)[number], Task> = {
  virtual_assistant: VA,
  customer_support: CS,
  developer: DEV,
  other: VA,
};

export const EXPERIENCE = {
  '0-1': 'Kurang dari 1 tahun',
  '1-3': '1–3 tahun',
  '3-5': '3–5 tahun',
  '5+': 'Lebih dari 5 tahun',
} as const;

export const AVAILABILITY = {
  full_time: 'Penuh waktu (sekitar 40 jam per minggu)',
  part_time: 'Paruh waktu',
} as const;

export const VOICE_SECONDS = { min: 10, max: 90 };
export const MAX_ANSWER_CHARS = { text: 5_000, code: 50_000 };
export const MAX_AUDIO_BYTES = 3 * 1024 * 1024;
export const AUDIO_TYPES: Record<string, string> = { 'audio/webm': 'webm', 'audio/ogg': 'ogg', 'audio/mp4': 'm4a' };

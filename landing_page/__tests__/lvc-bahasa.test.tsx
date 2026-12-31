// LeetVibeCode in Bahasa Indonesia: which language a page gets, what happens without a translation, how the two
// languages point at each other for search engines, and no English left over.
import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';

let visitor = new Headers();
jest.mock('next/headers', () => ({ headers: async () => visitor }));
import { IndonesianHint, LangSwitch, otherLanguage } from '@/components/lvc/Languages';
import { Play, shareText } from '@/components/lvc/Play';
import { LVC_COPY_ID } from '@/lib/copy';
import { getAlreadyRegisteredEmail, getWelcomeEmail } from '@/lib/email/templates';
import { pageLang, practiceMetadata } from '@/lib/lvc/metadata';
import type { View } from '@/lib/lvc/play';
import { ONLY_ID, STRINGS } from '@/lib/lvc/strings';

const LVC = 'https://leetvibecode.authentyc.ai';
const view = {
  slug: 'double', title: 'Kali Dua', difficulty: 'Easy', tags: [], statement: 'Kotak tua ini memberi dua kali `x`.\n\nBuat fungsi yang hasilnya sama dengan kotak itu.', untranslated: false, params: ['x'],
  examples: [{ args: [2], expected: 4 }], tries: [], maxTries: 2, run: null, code: '', turns: [], prompts: 0, maxPrompts: 10,
  submissions: [], hidden: 2, accepted: false, done: false, lazy: { passed: 1, total: 2 }, moves: 0, ai: null, starter: [3],
  hand: null, checks: [], maxChecks: 3, byHand: null,
} as unknown as View;

/** Every text in the dictionary, with 3 for each value in it and without the addresses of its links. */
const texts = (value: unknown): string[] =>
  typeof value === 'function'
    ? texts(value(3, 3, 3, 3, 3, 3))
    : typeof value === 'string'
      ? [value.replace(/\]\([^)]*\)/g, ']').replace('"Implement it."', '')]
      : Object.values(value as object).flatMap(texts);
const ENGLISH = /\b(the|of|your?|and|with|is|are|this|that|it|for|by|moves?|left|not|can|to|in|an?|old|or|on|be|see|try|again|friend|hidden|rules?|tests?|hand|anda|gim|games?)\b/i;

it('has no English words left in Bahasa, never says "Anda", and does not call itself a game', () => {
  const { judge, taskStart, ...play } = STRINGS.id.play;
  const left = [...texts({ ...STRINGS.id, play, switchTo: '' }), ...judge.map(([, to]) => to), taskStart, ...texts(ONLY_ID), ...texts(LVC_COPY_ID)].filter((text) => ENGLISH.test(text));
  expect(left).toEqual([]);
  // Tags come from the database, so the types cannot check them.
  expect(Object.values(STRINGS.id.tags).filter((tag) => ENGLISH.test(tag))).toEqual([]);
});

it('gets the language from the header that middleware.ts sets, and English without it', async () => {
  visitor = new Headers();
  expect(await pageLang()).toBe('en');
  visitor = new Headers({ 'x-lang': 'id' });
  expect(await pageLang()).toBe('id');
});

it('names both languages on both pages, each with its own address and picture', () => {
  const languages = { en: `${LVC}/lvc/problems/bus`, id: `${LVC}/lvc/id/problems/bus`, 'x-default': `${LVC}/lvc/problems/bus` };
  const meta = (lang: 'en' | 'id') => practiceMetadata('Bus', 'x', '/lvc/problems/bus', '/lvc/problems/bus/opengraph-image', lang);
  expect(meta('en')).toMatchObject({ alternates: { canonical: languages.en, languages }, openGraph: { url: languages.en, locale: 'en_US', images: { url: '/lvc/problems/bus/opengraph-image?v=2' } } });
  expect(meta('id')).toMatchObject({ alternates: { canonical: languages.id, languages }, openGraph: { url: languages.id, locale: 'id_ID', images: { url: '/lvc/id/problems/bus/opengraph-image?v=2' } } });
  // The home page is / on LeetVibeCode's own host.
  expect(practiceMetadata('Home', 'x', '/lvc', undefined, 'id')).toMatchObject({ title: 'Home', alternates: { canonical: `${LVC}/lvc/id`, languages: { en: LVC, id: `${LVC}/lvc/id` } } });
  // The guides are in English only.
  expect(practiceMetadata('Guide', 'x', '/ai-coding-interviews').alternates).toEqual({ canonical: `${LVC}/ai-coding-interviews` });
});

it('switches language on the same problem and keeps the challenge and the tags', () => {
  const here = new Headers({ host: new URL(LVC).host });
  const query = { beat: '12', by: 'hand', utm_source: 'facebook', utm_content: 'a b', gone: undefined };
  expect(otherLanguage(here, 'en', '/lvc/problems/bus', query)).toBe('/lvc/id/problems/bus?beat=12&by=hand&utm_source=facebook&utm_content=a+b');
  expect(otherLanguage(here, 'id', '/lvc/problems/bus', {})).toBe('/lvc/problems/bus');
  expect(otherLanguage(here, 'en', '/lvc', {})).toBe('/lvc/id');
  expect(otherLanguage(here, 'id', '/lvc', { utm_source: 'x' })).toBe('/?utm_source=x');
  expect(otherLanguage(new Headers({ host: 'localhost' }), 'id', '/lvc', {})).toBe('/lvc');
  render(<LangSwitch lang="en" href="/lvc/id" />);
  expect(screen.getByRole('link', { name: 'Bahasa Indonesia' })).toHaveAttribute('hreflang', 'id');
});

it.each([
  ['id-ID,id;q=0.9,en-US;q=0.8', 'en', true],
  ['in-ID', 'en', true],
  ['en-US,en;q=0.9,id;q=0.8', 'en', false],
  ['', 'en', false],
  ['id-ID', 'id', false],
] as const)('with a browser in "%s" on a page in %s, the line in Bahasa shows: %s', (accept, lang, shows) => {
  render(<IndonesianHint visitor={new Headers({ 'accept-language': accept })} lang={lang} href="/lvc/id" />);
  expect(Boolean(screen.queryByRole('link', { name: ONLY_ID.hint }))).toBe(shows);
});

it('cuts the statement in two in either language, and says so when it is still in English', () => {
  const { container, unmount } = render(<Play lang="id" initial={view} />);
  expect(screen.getByRole('heading', { name: 'Tugas untuk AI' })).toBeInTheDocument();
  expect(screen.queryByText(ONLY_ID.untranslated)).not.toBeInTheDocument();
  expect(container.querySelector('[lang=en]')).toBeNull();
  unmount();
  render(<Play lang="id" initial={{ ...view, statement: 'An old box.\n\nWrite a function that doubles.', untranslated: true }} />);
  expect(screen.getByRole('heading', { name: 'Tugas untuk AI' })).toBeInTheDocument();
  expect(screen.getByText(ONLY_ID.untranslated)).toBeInTheDocument();
  expect(screen.getByText('An old box.').closest('[lang]')).toHaveAttribute('lang', 'en');
});

it("shows the judge's saved English messages in Bahasa", () => {
  render(<Play lang="id" initial={{ ...view, code: 'x', prompts: 1, moves: 1, run: { loadError: 'Your code must define a function named double.', results: [] } }} />);
  expect(screen.getByText('Kode AI tidak bisa dijalankan: Kodenya harus punya fungsi bernama double.')).toBeInTheDocument();
});

it('sends a friend to the page in Bahasa', () => {
  const won = { ...view, accepted: true, done: true, moves: 3, prompts: 1, tries: [{}], submissions: [{}], ai: { moves: 5 } } as unknown as View;
  expect(shareText(won, undefined, undefined, 'id')).toBe(
    `LeetVibeCode: Kali Dua\nAku menemukan aturan rahasia sistem lama ini dan membuat AI menirunya dalam 3 langkah (1 run, 1 prompt, 1 submit). Pemain AI butuh 5.\nBisa di bawah 3 langkah?\n${LVC}/lvc/id/problems/double?beat=3&utm_source=challenge`,
  );
});

it('writes to people who sign up in Bahasa in Bahasa, as LeetVibeCode', () => {
  const to = { side: 'developer', site: 'lvc', lang: 'id', testUrl: 'https://x.test/t' } as const;
  for (const email of [getWelcomeEmail(to), getAlreadyRegisteredEmail(to)]) {
    expect(email.html).toContain('<html lang="id">');
    expect(email).toMatchObject({ subject: expect.stringContaining('LeetVibeCode-mu'), from: expect.stringMatching(/^LeetVibeCode </) });
    expect(email.html).not.toMatch(/open to work|perusahaan|employer/i);
  }
});

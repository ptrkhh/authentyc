// Every landing page must stay accessible, and the form must send what the API's schema expects.

import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import Home from '@/app/page';
import { Landing } from '@/components/landing/Landing';
import { DEVELOPER_COPY, DEVELOPER_COPY_ID, EMPLOYER_COPY, LVC_COPY } from '@/lib/copy';
import { LVC_URL } from '@/lib/constants';
import { COUNTRIES } from '@/lib/countries';
import { signupSchema } from '@/lib/utils/validation';

expect.extend(toHaveNoViolations);


it.each([
  ['employer', EMPLOYER_COPY],
  ['developer', DEVELOPER_COPY],
  ['Indonesian developer', DEVELOPER_COPY_ID],
  ['LeetVibeCode', LVC_COPY],
])('the %s page has no axe violations', async (_, copy) => {
  const { container } = render(<Landing copy={copy} />);
  expect(await axe(container)).toHaveNoViolations();
});

it('offers every served country and nothing else', () => {
  render(<Landing copy={DEVELOPER_COPY} />);
  const codes = [...(screen.getByLabelText('Country you live in') as HTMLSelectElement).options]
    .map((o) => o.value)
    .filter(Boolean);
  expect(new Set(codes)).toEqual(COUNTRIES);
  expect(codes).toEqual(expect.arrayContaining(['ID', 'US', 'SG', 'IN']));
  expect(codes).not.toEqual(expect.arrayContaining(['DE']));
  expect(codes).not.toContain('GB');
});

it('the Indonesian form defaults to Indonesia and posts a sign-up the API accepts', async () => {
  const fetchMock = jest.fn(async () => ({ ok: true, status: 200 }));
  global.fetch = fetchMock as unknown as typeof fetch;
  render(<Landing copy={DEVELOPER_COPY_ID} />);

  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'budi@example.com' } });
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: DEVELOPER_COPY_ID.form.submit }));

  expect(await screen.findByRole('status')).toHaveTextContent(DEVELOPER_COPY_ID.form.success);
  const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toBe('/api/signup');
  const body = JSON.parse(init.body as string);
  expect(body).toEqual({ side: 'developer', lang: 'id', email: 'budi@example.com', country: 'ID', consent: true });
  expect(signupSchema.safeParse(body).success).toBe(true);
});

it('the LeetVibeCode form signs players up on LeetVibeCode', async () => {
  const fetchMock = jest.fn(async () => ({ ok: true, status: 200 }));
  global.fetch = fetchMock as unknown as typeof fetch;
  render(<Landing copy={LVC_COPY} />);

  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'ana@example.com' } });
  fireEvent.change(screen.getByLabelText('Country you live in'), { target: { value: 'US' } });
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: LVC_COPY.form.submit }));

  await screen.findByRole('status');
  const [, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  const body = JSON.parse(init.body as string);
  expect(body).toMatchObject({ side: 'developer', site: 'lvc', lang: 'en', country: 'US' });
  expect(signupSchema.safeParse(body).success).toBe(true);
});

it('the employer form shows the rate-limit message on 429', async () => {
  global.fetch = jest.fn(async () => ({ ok: false, status: 429 })) as unknown as typeof fetch;
  render(<Landing copy={EMPLOYER_COPY} />);

  fireEvent.change(screen.getByLabelText('Work email'), { target: { value: 'boss@example.com' } });
  fireEvent.change(screen.getByLabelText('Where your business is based'), { target: { value: 'AU' } });
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: EMPLOYER_COPY.form.submit }));

  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(EMPLOYER_COPY.form.rateLimited));
});

it('while hiring is off, the home page takes no sign-ups and points to LeetVibeCode', async () => {
  const { container } = render(<Home />);
  expect(container.querySelector('form')).toBeNull();
  expect(screen.getByRole('link', { name: /LeetVibeCode/ })).toHaveAttribute('href', LVC_URL);
  expect(await axe(container)).toHaveNoViolations();
});

it('the LeetVibeCode page opens with a game, and keeps the scored challenge with its sign-up below', () => {
  const { container } = render(<Landing copy={LVC_COPY} />);
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('This old machine has a secret. Can you find it?');
  expect(screen.getByRole('link', { name: 'Play The Hotel Elevator' })).toHaveAttribute('href', '/lvc/problems/hotel-elevator');
  expect(screen.getByRole('link', { name: 'All problems' })).toHaveAttribute('href', '/lvc/problems');
  const challenge = container.querySelector('#challenge')!;
  expect(challenge.querySelector('h2')).toHaveTextContent('Can you beat AI alone?');
  expect(container.querySelector('form')!.closest('#challenge')).toBe(challenge);
  expect(container.querySelectorAll('form')).toHaveLength(1);
});

it('the LeetVibeCode page does not promise hiring', () => {
  expect(JSON.stringify(LVC_COPY)).not.toMatch(/open to work|employer|hiring/i);
});

// Both landing pages must stay accessible, and the form must send what the API's schema expects.

import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { Landing } from '@/components/landing/Landing';
import { EMPLOYER_COPY, WORKER_COPY } from '@/lib/copy';

expect.extend(toHaveNoViolations);

jest.mock('../lib/analytics/posthog', () => ({ trackEvent: jest.fn() }));
jest.mock('../lib/analytics/useScrollTracking', () => ({ useScrollTracking: () => {} }));

it.each([
  ['employer', EMPLOYER_COPY],
  ['worker', WORKER_COPY],
])('the %s page has no axe violations', async (_, copy) => {
  const { container } = render(<Landing copy={copy} />);
  expect(await axe(container)).toHaveNoViolations();
});

it('the worker form posts a worker signup and shows the success message', async () => {
  const fetchMock = jest.fn(async () => ({ ok: true, status: 200 }));
  global.fetch = fetchMock as unknown as typeof fetch;
  render(<Landing copy={WORKER_COPY} />);

  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'budi@example.com' } });
  fireEvent.change(screen.getByLabelText('Bidang kerja'), { target: { value: 'customer_support' } });
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: WORKER_COPY.form.submit }));

  expect(await screen.findByRole('status')).toHaveTextContent(WORKER_COPY.form.success);
  const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
  expect(url).toBe('/api/waitlist');
  expect(JSON.parse(init.body as string)).toEqual({
    side: 'worker',
    email: 'budi@example.com',
    job_role: 'customer_support',
    consent: true,
  });
});

it('the employer form shows the rate-limit message on 429', async () => {
  global.fetch = jest.fn(async () => ({ ok: false, status: 429 })) as unknown as typeof fetch;
  render(<Landing copy={EMPLOYER_COPY} />);

  fireEvent.change(screen.getByLabelText('Work email'), { target: { value: 'boss@example.com' } });
  fireEvent.change(screen.getByLabelText("Role you're hiring for"), { target: { value: 'developer' } });
  fireEvent.change(screen.getByLabelText('Where your business is based'), { target: { value: 'AU' } });
  fireEvent.click(screen.getByRole('checkbox'));
  fireEvent.click(screen.getByRole('button', { name: EMPLOYER_COPY.form.submit }));

  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(EMPLOYER_COPY.form.rateLimited));
});

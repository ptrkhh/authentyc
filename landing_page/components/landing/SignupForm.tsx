'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { trackEvent } from '@/lib/analytics/posthog';
import type { Copy } from '@/lib/copy';

const fieldClass = 'mt-2 h-11 bg-dark-950';
const selectClass =
  'mt-2 flex h-11 w-full rounded-md border border-input bg-dark-950 px-3 text-base focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm';

export function SignupForm({ side, form }: { side: Copy['side']; form: Copy['form'] }) {
  const [status, setStatus] = useState<'idle' | 'submitting' | 'done'>('idle');
  const [error, setError] = useState('');

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const body = {
      side,
      email: fields.email,
      job_role: fields.job_role,
      ...(form.country && { country: fields.country }),
      consent: fields.consent === 'on',
    };
    setStatus('submitting');
    setError('');
    try {
      // The query string carries UTM tags, which the API reads from the request URL.
      const response = await fetch(`/api/waitlist${window.location.search}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (response.ok) {
        setStatus('done');
        trackEvent('waitlist_signup', { side, job_role: body.job_role, country: body.country });
        return;
      }
      setError(
        response.status === 429 ? form.rateLimited : response.status === 400 ? form.invalid : form.error
      );
    } catch {
      setError(form.error);
    }
    setStatus('idle');
  }

  if (status === 'done') {
    return (
      <p role="status" className="mt-6 rounded-md border border-brand-primary/40 bg-brand-primary/10 p-4">
        {form.success}
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-5 [color-scheme:dark]">
      <div>
        <Label htmlFor="email">{form.email}</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder={form.emailPlaceholder}
          required
          className={fieldClass}
        />
      </div>
      <div>
        <Label htmlFor="job_role">{form.role}</Label>
        <select id="job_role" name="job_role" required defaultValue="" className={selectClass}>
          <option value="" disabled>
            {form.choose}
          </option>
          {Object.entries(form.roleOptions).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
      {form.country && (
        <div>
          <Label htmlFor="country">{form.country.label}</Label>
          <select id="country" name="country" required defaultValue="" className={selectClass}>
            <option value="" disabled>
              {form.choose}
            </option>
            {Object.entries(form.country.options).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="flex items-start gap-3">
        <input
          id="consent"
          name="consent"
          type="checkbox"
          required
          className="mt-1 h-4 w-4 shrink-0 accent-brand-primary"
        />
        <Label htmlFor="consent" className="font-normal leading-snug text-muted-foreground">
          {form.consent.before}
          <a href={form.consent.href} target="_blank" className="text-foreground underline underline-offset-2">
            {form.consent.link}
          </a>
          {form.consent.after}
        </Label>
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-400">
          {error}
        </p>
      )}
      <Button
        type="submit"
        disabled={status === 'submitting'}
        className="h-11 w-full bg-brand-primary text-base font-semibold text-dark-950 hover:bg-brand-primary-hover"
      >
        {status === 'submitting' ? form.submitting : form.submit}
      </Button>
    </form>
  );
}

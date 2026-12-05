# Authentyc landing page

authentyc.ai: an early-access list for a marketplace of Indonesian remote workers whose skills are proven by work tests.

- `/` is for employers, in English. They give an email, the role they are hiring for and their country (Singapore, Australia, the US or other; no EU/EEA).
- `/id` is for workers, in Bahasa Indonesia. They give an email and a role.
- `/privacy` and `/terms` hold both languages; `#id` jumps to the Indonesian half.

All copy lives in `lib/copy.ts`; the signup emails are in `lib/email/templates.ts`. Why the product changed: `../PIVOT_MEMO_2026-12.md`.

## Stack

Next.js 15 (App Router) and React 19, Tailwind, Supabase (Postgres, Singapore region), Resend for email, PostHog for analytics, hosted on Vercel.

## Run

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3000
npm test                     # jest: API route, landing pages, accessibility, CSRF
npm run lint && npx tsc --noEmit
```

Without `RESEND_API_KEY` the API stores signups but sends no email.

## API

`POST /api/waitlist` takes `{ side: 'employer' | 'worker', email, job_role, country? (employers only), consent: true }`.
- It rate-limits to 5 requests per hour per IP.
- It answers a duplicate address exactly like a new one, so the response never reveals who is registered.
- It sends at most one email per address per day, and records every send in `email_jobs`.

## Database

The schema is in `migration.sql`. Section 10 (2026-12-05) adds the `side`, `job_role`, `country` and `consent_version` columns. It also schedules the pg_cron job `purge-rate-limits`, which deletes IP-address rows after 7 days, as the privacy policy promises. Section 11 adds the work test: `work_tests` (hidden test cases, loaded from the private ops repo) and `work_samples`, plus the private `work-samples` storage bucket for voice recordings. To delete a worker, delete their `waitlist_leads` row (this also deletes their `work_samples` row), then remove their `<lead id>.*` file from the bucket through the Storage API.

Apply new sections to production before deploying code that needs them.

## Deploy

Merging to `main` does not deploy. Vercel builds the `production` branch, and the manual GitHub workflow "Deploy to Production" fast-forwards `production` to `main`:

```bash
gh workflow run "Deploy to Production" --ref main
```

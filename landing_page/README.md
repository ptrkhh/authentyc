# Authentyc site

authentyc.ai: AI-native developers, proven on a real task. A developer takes a 45-minute work test with any AI they like; hidden tests score their code out of 100, next to what AI alone scores on the same task. Employers will search and contact developers from January 2027. Plan and status: [`../PLAN.md`](../PLAN.md).

- `/` is for employers, in English: the early-access list.
- `/developers` (English) and `/id` (Bahasa Indonesia) are for developers. Signing up emails them a private test link.
- `/test/<id>.<signature>` is the work test, in English. It is not indexed, sends no referrer and no analytics.
- `/privacy` and `/terms` hold both languages; `#id` jumps to the Indonesian half.

Copy lives in `lib/copy.ts`, emails in `lib/email/templates.ts`, and the countries we serve in `lib/countries.ts`.

## Stack

Next.js 15 (App Router) and React 19, Tailwind, Supabase (Postgres and file storage, Singapore), Resend for email, PostHog for analytics, hosted on Vercel with functions in Singapore. Developers' code runs in QuickJS (WebAssembly) with no network or file access: `lib/worktest/judge.ts`.

## Run

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev                  # http://localhost:3000
npm test                     # jest: API routes, judge, pages, accessibility, CSRF
npm run lint && npx tsc --noEmit
```

Without `RESEND_API_KEY` the API stores sign-ups but sends no email. AI assistants: let the owner run `npm run dev`; don't start it yourself.

## API

`POST /api/signup` takes `{ side: 'employer' | 'developer', email, country, lang: 'en' | 'id', consent: true }`, where `country` is a code from `lib/countries.ts`.
- It allows 5 requests per hour per IP.
- It answers a duplicate address exactly like a new one, so the response never reveals who is registered. A developer who signs up again gets their test link again.
- It sends at most 2 emails per address per day (one address may sign up on both sides) and records every send in `email_jobs`.

The work test. `token` is the part of the test link after `/test/`. The test page documents the same API for developers, so their agents can take the test for them.
- `GET /api/test/status?token=…` returns the test as the developer sees it. It does not start the clock.
- `POST /api/test/start { token }` starts the clock, once, and returns the brief.
- `POST /api/test/run { token, input }` runs the old code on one input. An input the old code rejects does not use a run.
- `POST /api/test/submit { token, code }` judges the code on the hidden cases and answers only "n of N passed". Code that fails to load does not use a submission; submissions are accepted until 60 seconds after time is up.
- `POST /api/test/finish` (multipart: a 20-second to 3-minute voice recording, name, experience, availability, expected monthly pay in US$, an optional GitHub URL, and consent to show the profile to employers) ends the test and returns the score.

Each developer gets a variant from `test_variants`, which sets the minutes, runs and submissions (currently 45, 12 and 3). The score adds the weights of the groups of hidden cases that pass, times 1, 0.9 or 0.8 for the first, second or third submission; the best submission counts.

## Database

`schema.sql` is the whole schema: `developers`, `employers`, `test_variants` (the tasks and their hidden cases, loaded from the private ops repo and never committed here), `test_sessions`, `test_events`, `email_jobs`, `rate_limits`, the private `work-samples` bucket for voice recordings, and the pg_cron job that deletes IP addresses after 7 days, as the privacy policy promises. Row-level security is on and the public roles have no grants: only the API routes, with the secret key, read or write. How to delete a person is at the end of `schema.sql`.

Apply schema changes to production before deploying code that needs them. Pull-request previews use the production database.

## Deploy

Merging to `main` does not deploy. Vercel builds the `production` branch, and the manual GitHub workflow "Deploy to Production" fast-forwards `production` to `main`:

```bash
gh workflow run "Deploy to Production" --ref main
```

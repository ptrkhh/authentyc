# Authentyc and LeetVibeCode

One app, two sites on one engine. LeetVibeCode (leetvibecode.authentyc.ai) is for play: free coding challenges for AI-native developers, with a public leaderboard. Authentyc (www.authentyc.ai) is for work; its hiring side is switched off for now. Both run the same challenge: a 45-minute task with any AI; hidden tests score the code out of 100, next to what AI alone scores on the same task. Plan and status: [`../PLAN.md`](../PLAN.md).

- `HIRING_OPEN` in `lib/constants` is off: `/` is a short page without a form, `/developers` and `/id` redirect to LeetVibeCode, and the server refuses hiring sign-ups and open-to-work profiles. The rest of this file describes the site with it on.
- `/` is for employers, in English: the early-access list.
- `/developers` (English) and `/id` (Bahasa Indonesia) are for developers. Signing up emails them a private challenge link, which Authentyc calls the work test.
- `/lvc` is LeetVibeCode's home: a button that opens a practice problem (today's new one, else the hotel elevator), then the scored challenge with its sign-up, and the leaderboard. `middleware.ts` serves it at `/` on LeetVibeCode's host; every other path is the same on both hosts.
- `/lvc/id`, `/lvc/id/problems` and `/lvc/id/problems/<slug>` are the same pages in Bahasa Indonesia: `middleware.ts` rewrites them to `/lvc/...` with the header `x-lang: id`, which `pageLang()` reads. Texts are in `lib/lvc/strings.ts`, the home page's in `lib/copy.ts`, and a problem's title and statement in `lvc_problems.translations`. A path under `/lvc` that has no Indonesian texts yet is still served at `/lvc/id/...`, in English: don't link to it.
- `/test/<id>.<signature>` is the challenge, in English. It is not indexed, sends no referrer and no analytics. After finishing, the developer sees their score and may join the leaderboard under a nickname and switch on open to work, each separately.
- `/privacy` and `/terms` cover both sites and hold both languages; `#id` jumps to the Indonesian half.

Copy lives in `lib/copy.ts`, emails in `lib/email/templates.ts`, and the countries we serve in `lib/countries.ts`.

## Stack

Next.js 15 (App Router) and React 19, Tailwind, Supabase (Postgres and file storage, Singapore), Resend for email, hosted on Vercel with functions in Singapore. Developers' code runs in QuickJS (WebAssembly) with no network or file access: `lib/worktest/judge.ts`.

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

`POST /api/signup` takes `{ side: 'employer' | 'developer', site?: 'authentyc' | 'lvc', email, country, lang: 'en' | 'id', consent: true }`, where `country` is a code from `lib/countries.ts`. `site` (default `authentyc`) is where a developer signed up: LeetVibeCode players get LeetVibeCode's email, in the language of the page, with a link on LeetVibeCode's host.
- It allows 5 requests per hour per IP.
- It answers a duplicate address exactly like a new one, so the response never reveals who is registered. A developer who signs up again gets their test link again.
- It sends at most 2 emails per address per day (one address may sign up on both sides) and records every send in `email_jobs`.

The work test. `token` is the part of the test link after `/test/`. The test page documents the same API for developers, so their agents can take the test for them.
- `GET /api/test/status?token=…` returns the test as the developer sees it. It does not start the clock.
- `POST /api/test/start { token }` starts the clock, once, and returns the brief.
- `POST /api/test/run { token, input }` runs the old code on one input. An input the old code rejects does not use a run.
- `POST /api/test/submit { token, code }` judges the code on the hidden cases and answers only "n of N passed". Code that fails to load does not use a submission; submissions are accepted until 60 seconds after time is up.
- `POST /api/test/finish { token }` ends the test, stores the best submission's score and returns it with the AI-alone lines. Finishing again changes nothing.
- `POST /api/test/nickname { token, nickname }`, after finishing, puts the developer on the public leaderboard (nickname, score, date); `nickname: null` takes them off. Nicknames are 3 to 20 letters, digits, `_` or `-`, unique ignoring case.
- `POST /api/test/profile` (multipart: a 20-second to 3-minute voice recording, name, experience, availability, expected monthly pay in US$, an optional GitHub URL, and consent to show the profile to employers), after finishing, switches on open to work. Sending it again replaces both. It allows 10 requests per hour per IP.

Each developer gets a variant from `test_variants`, which sets the minutes, runs and submissions (currently 45, 12 and 3). The score adds the weights of the groups of hidden cases that pass, times 1, 0.9 or 0.8 for the first, second or third submission; the best submission counts.

### Practice

`/lvc/problems` lists the published rows of `lvc_problems`. `POST /api/lvc/prompt { slug, prompt }`, `/api/lvc/try { slug, args }`, `/api/lvc/submit { slug }` and `/api/lvc/hand { slug, answers }` each make one move for the anonymous player in the `lvc_player` cookie. `hand` is for days when the AI's allowance is spent: without `answers` it opens five hidden inputs, with them it says how many of the player's answers are right. The AI is any OpenAI-compatible API: `LVC_AI_BASE_URL`, `LVC_AI_KEY`, `LVC_AI_MODEL` and `LVC_AI_PARAMS` (JSON merged into each request). The header `x-lang: id` gives the title, the statement and the errors in Bahasa Indonesia.

## Database

`schema.sql` is the whole schema: `developers`, `employers`, `test_variants` (the tasks and their hidden cases, loaded from the private ops repo and never committed here), `test_sessions`, `test_events`, `email_jobs`, `rate_limits`, the private `work-samples` bucket for voice recordings, and the pg_cron job that deletes IP addresses after 7 days, as the privacy policy promises. Row-level security is on and the public roles have no grants: only the API routes, with the secret key, read or write. How to delete a person is at the end of `schema.sql`.

Apply schema changes to production before deploying code that needs them. Pull-request previews use the production database.

## Deploy

LeetVibeCode's host, leetvibecode.authentyc.ai, must be a domain of this Vercel project.

Merging to `main` does not deploy. Vercel builds the `production` branch, and the manual GitHub workflow "Deploy to Production" fast-forwards `production` to `main`:

```bash
gh workflow run "Deploy to Production" --ref main
```

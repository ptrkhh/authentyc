-- Authentyc database (Supabase Postgres, project in Singapore). There is no migration tool:
-- this file is the whole schema, applied by hand in the SQL editor. Only the server, with the
-- secret key, reads or writes it: RLS is on with no policies, and anon/authenticated get nothing.
-- Test variants (the hidden rules and test cases) are loaded from the private ops repo, never
-- from this public one.

-- ============================================================================================
-- People
-- ============================================================================================

create table developers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and length(email) <= 254),
  country text not null check (country ~ '^[A-Z]{2}$'),
  lang text not null default 'en' check (lang in ('en', 'id')),
  consent_version text not null,
  site text not null default 'authentyc' check (site in ('authentyc', 'lvc')), -- where they signed up
  -- Shown with their score on the public LeetVibeCode leaderboard; null keeps them off it.
  nickname text check (nickname ~ '^[A-Za-z0-9_-]{3,20}$'),
  -- "Open to work": the profile, filled in after the test. Employers see it only once
  -- profile_consent_version is set.
  display_name text check (length(display_name) between 1 and 80),
  experience text check (experience in ('0-1', '1-3', '3-5', '5+')),
  availability text check (availability in ('full_time', 'part_time')),
  expected_pay_usd integer check (expected_pay_usd between 1 and 100000), -- per month, full time
  github_url text check (github_url ~ '^https://github\.com/[A-Za-z0-9-]{1,39}$'),
  profile_consent_version text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  referrer text,
  created_at timestamptz not null default now()
);

create unique index developers_nickname on developers (lower(nickname));

create table employers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email = lower(email) and length(email) <= 254),
  country text not null check (country ~ '^[A-Z]{2}$'),
  consent_version text not null,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  referrer text,
  created_at timestamptz not null default now()
);

-- ============================================================================================
-- The work test: probe-and-build. The brief is incomplete; the candidate runs a hidden oracle
-- on inputs of their choice (runs are scarce), then submits code that is judged on hidden cases.
-- ============================================================================================

create table test_variants (
  id text primary key, -- family/seed, e.g. 'probe-1/2'
  brief text not null, -- markdown shown to the candidate
  fn_name text not null,
  oracle_js text not null, -- defines probe(input), returning { error } or { output }; runs in QuickJS
  cases jsonb not null, -- [{ args, expected, weight, partial }], see lib/worktest/session.ts
  run_budget integer not null check (run_budget > 0),
  submit_budget integer not null check (submit_budget between 1 and 3),
  minutes integer not null check (minutes > 0),
  paste_baseline real, -- score of the brief pasted into a chatbot, no runs
  agent_baseline real, -- best AI agent alone with the same budget; null until measured
  active boolean not null default false,
  created_at timestamptz not null default now()
);

-- shortcut: one test per developer (the unique developer_id, and the test link names the developer);
-- a second challenge needs a session id in the link and a unique (developer_id, variant family).
create table test_sessions (
  id uuid primary key default gen_random_uuid(),
  developer_id uuid not null unique references developers (id) on delete cascade,
  variant_id text not null references test_variants (id),
  started_at timestamptz not null default now(),
  runs_left integer not null check (runs_left >= 0),
  submissions_left integer not null check (submissions_left >= 0),
  -- The voice walkthrough, in the work-samples bucket. Deleting the row does not delete the file:
  -- remove it through the Storage API.
  audio_path text,
  finished_at timestamptz,
  score real check (score between 0 and 100) -- the best submission, set when the test is finished
);

create table test_events (
  id bigint generated always as identity primary key,
  session_id uuid not null references test_sessions (id) on delete cascade,
  kind text not null check (kind in ('run', 'submit')),
  input jsonb, -- run
  output jsonb, -- run
  code text, -- submit
  passed integer, -- submit
  total integer, -- submit
  score real, -- submit: 0 to 100, after the resubmission discount
  created_at timestamptz not null default now()
);
create index test_events_session on test_events (session_id, id);

-- Uses one run or submission. Returns how many are left, or null if none were left or the
-- session is finished. Atomic, so parallel requests cannot overspend.
create function use_turn(p_session uuid, p_kind text) returns integer
language sql
set search_path = public
as $$
  update test_sessions
  set runs_left = runs_left - (p_kind = 'run')::int,
      submissions_left = submissions_left - (p_kind = 'submit')::int
  where id = p_session
    and finished_at is null
    and case p_kind when 'run' then runs_left when 'submit' then submissions_left end > 0
  returning case p_kind when 'run' then runs_left else submissions_left end;
$$;
revoke execute on function use_turn(uuid, text) from public, anon, authenticated;

-- Voice walkthroughs, at <developer id>.<webm|ogg|m4a>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('work-samples', 'work-samples', false, 3145728, array['audio/webm', 'audio/ogg', 'audio/mp4'])
on conflict (id) do nothing;

-- ============================================================================================
-- LeetVibeCode practice: players prompt a built-in AI (they cannot type code), run the old system
-- on inputs of their choice to find the rules its statement leaves out, and submit to hidden tests.
-- Problems are loaded from the private ops repo (ops/lvc/publish.mjs) and kept apart from the
-- test variants, so a practice page can never reveal a hiring test.
-- ============================================================================================

create table lvc_problems (
  slug text primary key,
  title text not null,
  difficulty text not null,
  tags jsonb not null default '[]',
  statement text not null,                   -- shown; the rules it leaves out are the puzzle
  fn_name text not null,
  params jsonb not null,                     -- the function's parameter names, for the input boxes
  examples jsonb not null,                   -- [{args, expected}], shown and free
  cases jsonb not null,                      -- hidden tests: [{args, expected, group}]
  publish_on date not null default current_date, -- hidden before this day (UTC)
  starter jsonb,                             -- the input the run box starts with; example 1 if null
  oracle_js text not null,                   -- hidden: defines probe(args), giving {output} or {error}
  probes integer not null,                   -- runs of the old system a player gets
  lazy jsonb not null,                       -- {passed, total} for the prompt "Implement it." alone, and shown: plain, the answer to
                                             -- the starter that the statement alone promises (left out: no comparison)
  ai jsonb not null,                         -- {accepted, prompts, probes, wrong} for an AI player
  position integer not null default 0,
  published boolean not null default false,  -- unpublished rows open by link, on previews only
  translations jsonb,                        -- {"id": {title, statement}} in Bahasa Indonesia; null: the page shows the English ones
  created_at timestamptz not null default now()
);

-- One attempt per anonymous player (the lvc_player cookie) and problem.
create table lvc_attempts (
  id uuid primary key default gen_random_uuid(),
  player uuid not null,
  problem text not null references lvc_problems (slug) on delete cascade,
  code text not null default '',
  history jsonb not null default '[]',       -- [{prompt, reply}]
  prompts integer not null default 0,
  tokens integer not null default 0,
  tries jsonb not null default '[]',         -- the player's inputs, with the old system's outputs
  run jsonb,                                 -- the code's results on the examples and tries
  submissions jsonb not null default '[]',   -- [{passed, total, prompt}]; with hand: solving by hand (Submission in lib/lvc/play.ts)
  accepted_at timestamptz,
  version integer not null default 0,        -- every write checks it: two tabs cannot overwrite
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (player, problem)
);

-- ============================================================================================
-- Plumbing
-- ============================================================================================

create table email_jobs (
  id uuid primary key default gen_random_uuid(),
  email_type text not null check (email_type in ('welcome', 'reminder')),
  recipient_email text not null,
  status text not null default 'queued' check (status in ('queued', 'sent', 'failed')),
  resend_email_id text,
  sent_at timestamptz,
  created_at timestamptz not null default now()
);
create index email_jobs_recipient on email_jobs (recipient_email, created_at);

-- Fixed-window counters keyed by IP (lib/utils/ratelimit.ts).
create table rate_limits (
  id uuid primary key default gen_random_uuid(),
  identifier text not null,
  endpoint text not null,
  request_count integer default 1,
  window_start timestamptz default now(),
  created_at timestamptz default now()
);
create unique index idx_rate_limits_unique on rate_limits (identifier, endpoint, window_start);

-- Counts one request and returns the count so far in this window. One statement, so parallel requests
-- each get their own number. Endpoints with different windows need different names.
create function use_rate_limit(p_identifier text, p_endpoint text, p_seconds integer) returns integer
language sql
set search_path = public
as $$
  insert into rate_limits (identifier, endpoint, request_count, window_start)
  values (p_identifier, p_endpoint, 1, to_timestamp(floor(extract(epoch from now()) / p_seconds) * p_seconds))
  on conflict (identifier, endpoint, window_start) do update set request_count = rate_limits.request_count + 1
  returning request_count;
$$;
revoke execute on function use_rate_limit(text, text, integer) from public, anon, authenticated;

-- The privacy policy promises that IP addresses are deleted after 7 days.
create extension if not exists pg_cron with schema pg_catalog;
select cron.schedule(
  'purge-rate-limits',
  '17 3 * * *',
  $$delete from public.rate_limits where window_start < now() - interval '7 days'$$
);
-- The privacy policy promises this.
select cron.schedule(
  'purge-practice',
  '27 3 * * *',
  $$delete from public.lvc_attempts where updated_at < now() - interval '1 year'$$
);

-- How often each page was looked at for 3 seconds (until 31 December 2026: opened) and where people came from.
-- No IP address, cookie or player ID.
create table page_views (
  day date not null,
  path text not null,
  source text not null,
  views integer not null default 1,
  primary key (day, path, source)
);
-- Made-up tags could fill the table: past 500 rows a day, new sources count as 'other'.
create function count_view(p_path text, p_source text) returns void
language sql
set search_path = public
as $$
  insert into page_views (day, path, source)
  select (now() at time zone 'utc')::date, p_path,
    case when (select count(*) from page_views where day = (now() at time zone 'utc')::date) < 500
      then p_source else 'other' end
  on conflict (day, path, source) do update set views = page_views.views + 1;
$$;
revoke execute on function count_view(text, text) from public, anon, authenticated;

alter table developers enable row level security;
alter table employers enable row level security;
alter table test_variants enable row level security;
alter table test_sessions enable row level security;
alter table test_events enable row level security;
alter table email_jobs enable row level security;
alter table rate_limits enable row level security;
alter table lvc_problems enable row level security;
alter table lvc_attempts enable row level security;
alter table page_views enable row level security;
revoke all on developers, employers, test_variants, test_sessions, test_events, email_jobs, rate_limits,
  lvc_problems, lvc_attempts, page_views from anon, authenticated;

-- Deleting a person (privacy requests, within 72 hours):
--   delete from developers where email = '...';   -- cascades to their test session and events
--   delete from employers where email = '...';
--   delete from email_jobs where recipient_email = '...';
--   delete from lvc_attempts where player = '...';   -- practice games, by the lvc_player cookie's ID
-- then remove <developer id>.* from the work-samples bucket through the Storage API.

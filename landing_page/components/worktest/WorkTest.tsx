'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { HIRING_OPEN } from '@/lib/constants';
import { AVAILABILITY, EXPERIENCE, MAX_CODE_CHARS, VOICE_SECONDS } from '@/lib/worktest/profile';
import type { Result, Status, TestView } from '@/lib/worktest/session';

type Started = Extract<TestView, { started: true }>;
type Reply = { error?: string } & Partial<Status> & Record<string, unknown>;
/** Where agents call the API: the host the developer is on, plus Vercel's bypass secret on a protected preview. */
type Api = { base: string; bypass?: string };

const fieldClass = 'mt-2 h-11 bg-dark-950';
const selectClass =
  'mt-2 flex h-11 w-full rounded-md border border-input bg-dark-950 px-3 text-base focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring md:text-sm';
const primaryClass = 'h-11 bg-brand-primary text-base font-semibold text-dark-950 hover:bg-brand-primary-hover';
const preClass = 'mt-2 overflow-x-auto whitespace-pre-wrap rounded-md border border-white/10 bg-dark-950 p-4 text-sm';
const headingClass = 'mt-12 font-display text-2xl font-semibold';
const errorClass = 'mt-3 text-sm text-red-400';
const OFFLINE = 'Could not reach the server. Check your connection and try again.';

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

async function send(url: string, body: BodyInit, json = true): Promise<{ ok: boolean; reply: Reply }> {
  try {
    const response = await fetch(url, {
      method: 'POST',
      body,
      headers: json ? { 'Content-Type': 'application/json' } : undefined,
    });
    return { ok: response.ok, reply: await response.json() };
  } catch {
    return { ok: false, reply: { error: OFFLINE } };
  }
}

/** The brief plus the API, for pasting into an AI agent. */
function agentBrief(view: Started, token: string, { base, bypass }: Api) {
  const curl = bypass ? `curl -s -H 'x-vercel-protection-bypass: ${bypass}'` : 'curl -s';
  return `${view.brief}

## Running the old code and submitting

Every call answers with JSON that includes runsLeft, submissionsLeft and secondsLeft.

Run the old code on one input, the argument for ${view.fnName}. Uses one run; inputs the old code rejects are free:
${curl} ${base}/api/test/run -H 'content-type: application/json' -d '{"token": "${token}", "input": <the input as JSON>}'

Submit solution.js. Uses one submission; the answer says how many hidden tests pass:
jq -n --arg token '${token}' --rawfile code solution.js '{token: $token, code: $code}' | ${curl} ${base}/api/test/submit -H 'content-type: application/json' -d @-

Time left, budgets left, and every run so far:
${curl} '${base}/api/test/status?token=${token}'
`;
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      className="h-10"
      onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => setCopied(false))}
    >
      {copied ? 'Copied' : label}
    </Button>
  );
}

function Recorder({ onChange }: { onChange: (audio: Blob | null) => void }) {
  const [seconds, setSeconds] = useState(0);
  const [recording, setRecording] = useState(false);
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const recorder = useRef<MediaRecorder | null>(null);

  async function start() {
    setError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream, { audioBitsPerSecond: 32_000 });
      const chunks: Blob[] = [];
      const startedAt = Date.now();
      const timer = setInterval(() => setSeconds(Math.floor((Date.now() - startedAt) / 1000)), 250);
      const limit = setTimeout(() => rec.state === 'recording' && rec.stop(), VOICE_SECONDS.max * 1000);
      rec.ondataavailable = (event) => chunks.push(event.data);
      rec.onstop = () => {
        clearInterval(timer);
        clearTimeout(limit);
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        if (Date.now() - startedAt < VOICE_SECONDS.min * 1000) {
          setError(`Too short: record at least ${VOICE_SECONDS.min} seconds.`);
          return;
        }
        const blob = new Blob(chunks, { type: rec.mimeType });
        setUrl(URL.createObjectURL(blob));
        onChange(blob);
      };
      if (url) URL.revokeObjectURL(url);
      setUrl('');
      onChange(null);
      setSeconds(0);
      rec.start();
      recorder.current = rec;
      setRecording(true);
    } catch {
      setError('Could not record. Allow microphone access in your browser, or try a recent Chrome or Safari.');
    }
  }

  return (
    <div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        {recording ? (
          <Button type="button" onClick={() => recorder.current?.stop()} className={primaryClass}>
            Stop recording
          </Button>
        ) : (
          <Button type="button" onClick={start} variant="outline" className="h-11">
            {url ? 'Record again' : 'Start recording'}
          </Button>
        )}
        {recording && (
          <span role="timer" className="tabular-nums text-muted-foreground">
            Recording… {clock(seconds)} / {clock(VOICE_SECONDS.max)}
          </span>
        )}
      </div>
      {url && !recording && <audio controls src={url} className="mt-4 w-full" />}
      {error && (
        <p role="alert" className={errorClass}>
          {error}
        </p>
      )}
    </div>
  );
}

function Intro({ view, onStart }: { view: Extract<TestView, { started: false }>; onStart: () => Promise<string> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return (
    <>
      <h1 className="font-display text-3xl font-bold">Your challenge</h1>
      <p className="mt-4 text-muted-foreground">
        You will replace a small piece of old code that a business still runs. Its notes are incomplete and the old code
        has quirks that customers rely on, so your version must keep them. You find them by running the old code on
        inputs you choose.
      </p>
      <ul className="mt-6 list-disc space-y-2 pl-6 text-muted-foreground">
        <li>{view.minutes} minutes, from the moment you press Start.</li>
        <li>{view.runBudget} runs of the old code. Inputs it rejects are free.</li>
        <li>
          {view.submitBudget} submissions. After each one you see how many hidden tests pass. Your best submission
          counts, with 10% off for a second and 20% off for a third.
        </li>
        <li>
          Use any tools you like: AI chat, coding agents, your own scripts. Your agent can run the old code and submit
          through a small API.
        </li>
        <li>When you finish, you see your score out of 100 next to what AI scores alone on the same challenge.</li>
      </ul>
      <p className="mt-6 text-muted-foreground">
        Afterwards you can put your score on the LeetVibeCode leaderboard under a nickname, if you like. You can take
        this challenge once, so set aside an hour.
      </p>
      {error && (
        <p role="alert" className={errorClass}>
          {error}
        </p>
      )}
      <Button
        type="button"
        disabled={busy}
        className={`mt-8 ${primaryClass}`}
        onClick={async () => {
          setBusy(true);
          setError(await onStart());
          setBusy(false);
        }}
      >
        {busy ? 'Starting…' : 'Start the challenge'}
      </Button>
    </>
  );
}

function OpenToWork({ token, onDone }: { token: string; onDone: (view: TestView) => void }) {
  const [audio, setAudio] = useState<Blob | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!audio) {
      setError('Record your voice note first.');
      return;
    }
    const form = new FormData(event.currentTarget);
    form.set('token', token);
    form.set('consent', 'true');
    form.set('audio', audio, 'voice');
    setBusy(true);
    setError('');
    const { ok, reply } = await send('/api/test/profile', form, false);
    if (ok) {
      onDone(reply as unknown as TestView);
      return;
    }
    setError(reply.error ?? 'Something went wrong. Try again.');
    setBusy(false);
  }

  return (
    <form onSubmit={onSubmit} className="[color-scheme:dark]">
      <h2 className={headingClass}>Open to work?</h2>
      <p className="mt-3 text-muted-foreground">
        Switch it on, and from January 2027 employers registered with Authentyc can see this challenge (your score,
        code and runs), a voice note and the profile below, and message you through Authentyc. Messages reach you by
        email; your address stays hidden. It stays off unless you switch it on.
      </p>
      <h3 className="mt-8 text-lg font-semibold">Your voice note</h3>
      <p className="mt-2 text-muted-foreground">
        In English, {VOICE_SECONDS.min} seconds to {VOICE_SECONDS.max / 60} minutes: what did you find, how did you find
        it, and how did you use AI? Employers listen to it.
      </p>
      <Recorder onChange={setAudio} />

      <h3 className="mt-8 text-lg font-semibold">Your profile</h3>
      <div className="mt-4 space-y-5">
        <div>
          <Label htmlFor="display_name">Name shown to employers</Label>
          <Input id="display_name" name="display_name" required maxLength={80} autoComplete="name" className={fieldClass} />
        </div>
        <div>
          <Label htmlFor="experience">Experience as a developer</Label>
          <select id="experience" name="experience" required defaultValue="" className={selectClass}>
            <option value="" disabled>
              Choose one
            </option>
            {Object.entries(EXPERIENCE).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="availability">Availability</Label>
          <select id="availability" name="availability" required defaultValue="" className={selectClass}>
            <option value="" disabled>
              Choose one
            </option>
            {Object.entries(AVAILABILITY).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="expected_pay_usd">Expected pay for full-time work, US dollars per month</Label>
          <Input
            id="expected_pay_usd"
            name="expected_pay_usd"
            type="number"
            required
            min={100}
            max={100000}
            step={1}
            inputMode="numeric"
            className={fieldClass}
          />
          <p className="mt-1 text-sm text-muted-foreground">Employers see this number.</p>
        </div>
        <div>
          <Label htmlFor="github">GitHub profile (optional)</Label>
          <Input id="github" name="github" maxLength={200} placeholder="https://github.com/you" className={fieldClass} />
        </div>
        <div className="flex items-start gap-3">
          <input id="consent" type="checkbox" required className="mt-1 h-4 w-4 shrink-0 accent-brand-primary" />
          <Label htmlFor="consent" className="font-normal leading-snug text-muted-foreground">
            I agree that Authentyc shows my name, country, experience, availability, expected pay, GitHub profile, and my challenge
            (code, runs, voice note and score) to employers registered with Authentyc. I can switch this off at any time
            by emailing hello@authentyc.ai. See the{' '}
            <a href="/privacy" target="_blank" className="text-foreground underline underline-offset-2">
              privacy policy
            </a>
            .
          </Label>
        </div>
      </div>
      {error && (
        <p role="alert" className={errorClass}>
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy} className={`mt-6 w-full ${primaryClass}`}>
        {busy ? 'Sending…' : 'Switch on open to work'}
      </Button>
    </form>
  );
}

function Nickname({ token, nickname, leaderboardUrl, onChange }: {
  token: string;
  nickname: string | null;
  leaderboardUrl: string;
  onChange: (nickname: string | null) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const leaderboard = (
    <a href={leaderboardUrl} className="text-foreground underline underline-offset-2">
      leaderboard
    </a>
  );

  async function save(next: string | null) {
    setBusy(true);
    setError('');
    const { ok, reply } = await send('/api/test/nickname', JSON.stringify({ token, nickname: next }));
    if (ok) onChange(next);
    else setError(reply.error ?? 'Something went wrong. Try again.');
    setBusy(false);
  }

  return (
    <section>
      <h2 className={headingClass}>The leaderboard</h2>
      {nickname ? (
        <>
          <p className="mt-3 text-muted-foreground">
            You are on the {leaderboard} as <strong className="text-foreground">{nickname}</strong>.
          </p>
          <Button type="button" variant="outline" disabled={busy} className="mt-4 h-11" onClick={() => save(null)}>
            Take me off the leaderboard
          </Button>
        </>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            save(String(new FormData(event.currentTarget).get('nickname')));
          }}
        >
          <p className="mt-3 text-muted-foreground">
            Pick a nickname to put your score on the public {leaderboard}. It shows the nickname, the score and the date,
            nothing else, so use your real name only if you want to be found by it.
          </p>
          <Label htmlFor="nickname" className="mt-4 block">
            Nickname: 3 to 20 letters, digits, _ or -
          </Label>
          <Input id="nickname" name="nickname" required minLength={3} maxLength={20} autoComplete="nickname" className={fieldClass} />
          <Button type="submit" disabled={busy} className={`mt-3 ${primaryClass}`}>
            {busy ? 'Saving…' : 'Join the leaderboard'}
          </Button>
        </form>
      )}
      {error && (
        <p role="alert" className={errorClass}>
          {error}
        </p>
      )}
    </section>
  );
}

function Finished({ token, view, setView, leaderboardUrl }: {
  token: string;
  view: Started & { result: Result };
  setView: (view: TestView) => void;
  leaderboardUrl: string;
}) {
  const { result } = view;
  const leaderboard = (
    <Nickname
      token={token}
      nickname={view.nickname}
      leaderboardUrl={leaderboardUrl}
      onChange={(nickname) => setView({ ...view, nickname })}
    />
  );
  const openToWork = !HIRING_OPEN ? null : view.openToWork ? (
    <section>
      <h2 className={headingClass}>You are open to work</h2>
      <p className="mt-3 text-muted-foreground">
        From January 2027, employers registered with Authentyc can find your profile and this challenge, and message
        you through Authentyc. Messages reach you by email; your address is not shown to them. To change your profile or
        switch this off, email hello@authentyc.ai.
      </p>
    </section>
  ) : (
    <OpenToWork token={token} onDone={setView} />
  );

  return (
    <>
      <div role="status">
        <h1 className="font-display text-3xl font-bold">Your score: {result.score} out of 100</h1>
        <p className="mt-6 text-muted-foreground">On the same challenge, for comparison:</p>
        <ul className="mt-2 list-disc space-y-2 pl-6 text-muted-foreground">
          {result.pasteBaseline !== null && (
            <li>The brief pasted into an AI chatbot, without runs: {result.pasteBaseline}</li>
          )}
          <li>
            An AI coding agent working alone, with the same runs and time:{' '}
            {result.agentBaseline ?? 'still being measured'}
          </li>
        </ul>
      </div>
      {/* Players who came for the game see the leaderboard first; job seekers see open to work first. */}
      {view.site === 'lvc' ? leaderboard : openToWork}
      {view.site === 'lvc' ? openToWork : leaderboard}
      <p className="mt-12 text-sm text-muted-foreground">To delete your data, email hello@authentyc.ai.</p>
    </>
  );
}

function FinishButton({ token, onDone }: { token: string; onDone: (view: TestView) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  return (
    <>
      <Button
        type="button"
        disabled={busy}
        className={`mt-6 ${primaryClass}`}
        onClick={async () => {
          setBusy(true);
          setError('');
          const { ok, reply } = await send('/api/test/finish', JSON.stringify({ token }));
          if (ok) {
            onDone(reply as unknown as TestView);
            window.scrollTo(0, 0);
            return;
          }
          setError(reply.error ?? 'Something went wrong. Try again.');
          setBusy(false);
        }}
      >
        {busy ? 'Finishing…' : 'Finish and see my score'}
      </Button>
      {error && (
        <p role="alert" className={errorClass}>
          {error}
        </p>
      )}
    </>
  );
}

function Console({ token, view, setView, api }: { token: string; view: Started; setView: (view: TestView) => void; api: Api }) {
  const [deadline, setDeadline] = useState(() => Date.now() + view.status.secondsLeft * 1000);
  const [now, setNow] = useState(() => Date.now());
  const [wrapUp, setWrapUp] = useState(false);
  const [input, setInput] = useState('');
  const [code, setCode] = useState('');
  const [submitted, setSubmitted] = useState(''); // the last code that was judged
  const [busy, setBusy] = useState<'' | 'run' | 'submit'>('');
  const [runError, setRunError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const { status } = view;
  const secondsLeft = Math.max(0, Math.round((deadline - now) / 1000));
  const timeUp = secondsLeft === 0;

  // Unsent code stays in this tab, so a reload does not lose it.
  const draft = `worktest-code-${token}`;
  useEffect(() => {
    try {
      setCode((now) => now || sessionStorage.getItem(draft) || '');
    } catch {} // storage is blocked
  }, [draft]);
  function write(text: string) {
    setCode(text);
    try {
      sessionStorage.setItem(draft, text);
    } catch {}
  }

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Picks up runs and submissions the developer's agent makes through the API.
  useEffect(() => {
    if (wrapUp || timeUp) return;
    const timer = setInterval(async () => {
      const response = await fetch(`/api/test/status?token=${encodeURIComponent(token)}`).catch(() => null);
      const next = response?.ok ? ((await response.json()) as TestView) : null;
      if (next?.started) {
        setView(next);
        setDeadline(Date.now() + next.status.secondsLeft * 1000);
      }
    }, 15_000);
    return () => clearInterval(timer);
  }, [token, wrapUp, timeUp, setView]);

  const withStatus = (reply: Reply, extra: Partial<Started> = {}) => {
    const { runsLeft = status.runsLeft, submissionsLeft = status.submissionsLeft, finished = status.finished } = reply;
    if (reply.secondsLeft !== undefined) setDeadline(Date.now() + reply.secondsLeft * 1000);
    setView({ ...view, ...extra, status: { runsLeft, submissionsLeft, finished, secondsLeft: reply.secondsLeft ?? secondsLeft } });
  };

  async function run() {
    let parsed: unknown;
    try {
      parsed = JSON.parse(input);
    } catch {
      setRunError('That is not valid JSON.');
      return;
    }
    setBusy('run');
    setRunError('');
    const { ok, reply } = await send('/api/test/run', JSON.stringify({ token, input: parsed }));
    if (ok) withStatus(reply, { runs: [...view.runs, { input: parsed, output: reply.output }] });
    else {
      setRunError(reply.error ?? 'Something went wrong. Try again.');
      withStatus(reply);
    }
    setBusy('');
  }

  async function submit() {
    setBusy('submit');
    setSubmitError('');
    const { ok, reply } = await send('/api/test/submit', JSON.stringify({ token, code }));
    if (ok) {
      setSubmitted(code);
      withStatus(reply, { submissions: [...view.submissions, { passed: Number(reply.passed), total: Number(reply.total) }] });
    } else {
      setSubmitError(reply.error ?? 'Something went wrong. Try again.');
      withStatus(reply);
    }
    setBusy('');
  }

  const counters = (
    <p className="sticky top-0 z-10 -mx-6 border-b border-white/10 bg-dark-950/95 px-6 py-3 text-sm tabular-nums">
      <span suppressHydrationWarning>Time left {clock(secondsLeft)}</span> · Runs left {status.runsLeft} · Submissions
      left {status.submissionsLeft}
    </p>
  );

  if (wrapUp || timeUp) {
    // The server still takes code for a minute after the time is up.
    const unsent = timeUp && status.submissionsLeft > 0 && code.trim() !== '' && code !== submitted;
    return (
      <>
        {counters}
        <h1 className="mt-8 font-display text-3xl font-bold">{timeUp ? 'Time is up' : 'Wrap up'}</h1>
        <p className="mt-4 text-muted-foreground">
          {view.submissions.length
            ? `Your best submission counts. Submissions: ${view.submissions.map((s) => `${s.passed} of ${s.total}`).join(', ')} hidden tests passed.`
            : !unsent && 'You have not submitted any code, so your score will be 0.'}
          {unsent && ' You still have code in the box. Submit it now: late code is refused after a minute.'}
        </p>
        {unsent && (
          <Button type="button" onClick={submit} disabled={busy !== ''} className={`mr-3 mt-6 ${primaryClass}`}>
            {busy === 'submit' ? 'Checking…' : 'Submit the code in your box'}
          </Button>
        )}
        {submitError && (
          <p role="alert" className={errorClass}>
            {submitError}
          </p>
        )}
        <FinishButton token={token} onDone={setView} />
        {!timeUp && (
          <Button type="button" variant="outline" className="ml-3 mt-6 h-11" onClick={() => setWrapUp(false)}>
            Back to the challenge
          </Button>
        )}
      </>
    );
  }

  return (
    <>
      {counters}
      <h1 className="mt-8 font-display text-3xl font-bold">Your challenge</h1>
      <div className="mt-4 flex flex-wrap gap-3">
        <CopyButton text={view.brief} label="Copy the brief" />
        <CopyButton text={agentBrief(view, token, api)} label="Copy the brief and API for your AI agent" />
      </div>
      <pre lang="en" className={preClass}>
        {view.brief}
      </pre>

      <h2 className={headingClass}>Run the old code</h2>
      <Label htmlFor="input" className="mt-4 block">
        Input: the argument for {view.fnName}, as JSON
      </Label>
      <Textarea
        id="input"
        value={input}
        onChange={(event) => setInput(event.target.value)}
        rows={6}
        spellCheck={false}
        className="mt-2 bg-dark-950 font-mono"
      />
      <Button
        type="button"
        onClick={run}
        disabled={busy !== '' || !input.trim() || status.runsLeft === 0}
        variant="outline"
        className="mt-3 h-11"
      >
        {busy === 'run' ? 'Running…' : `Run (${status.runsLeft} left)`}
      </Button>
      <div aria-live="polite">
        {runError && (
          <p role="alert" className={errorClass}>
            {runError}
          </p>
        )}
        {view.runs
          .map((r, i) => (
            <div key={i} className="mt-6">
              <h3 className="text-sm font-semibold">Run {i + 1}</h3>
              <pre className={preClass}>{JSON.stringify(r.input)}</pre>
              <pre className={preClass}>→ {JSON.stringify(r.output)}</pre>
            </div>
          ))
          .reverse()}
      </div>

      <h2 className={headingClass}>Submit your code</h2>
      <Label htmlFor="code" className="mt-4 block">
        Plain JavaScript that defines function {view.fnName}
      </Label>
      <Textarea
        id="code"
        value={code}
        onChange={(event) => write(event.target.value)}
        rows={16}
        maxLength={MAX_CODE_CHARS}
        spellCheck={false}
        className="mt-2 bg-dark-950 font-mono"
      />
      <Button
        type="button"
        onClick={submit}
        disabled={busy !== '' || !code.trim() || status.submissionsLeft === 0}
        className={`mt-3 ${primaryClass}`}
      >
        {busy === 'submit' ? 'Checking…' : `Submit (${status.submissionsLeft} left)`}
      </Button>
      <div aria-live="polite">
        {submitError && (
          <p role="alert" className={errorClass}>
            {submitError}
          </p>
        )}
        {view.submissions.map((s, i) => (
          <p key={i} className="mt-3">
            Submission {i + 1}: {s.passed} of {s.total} hidden tests passed.
          </p>
        ))}
      </div>

      <h2 className={headingClass}>Use the API</h2>
      <p className="mt-3 text-muted-foreground">
        Your scripts and AI agents can run and submit too; this page updates every 15 seconds. The link in your email is
        the key to your challenge, so share it with nothing but your own tools.
      </p>
      <pre className={preClass}>{agentBrief(view, token, api).slice(view.brief.length).trim()}</pre>

      <h2 className={headingClass}>Done?</h2>
      <p className="mt-3 text-muted-foreground">Finish to see your score. After that, no more runs or submissions.</p>
      <Button type="button" variant="outline" className="mt-4 h-11" onClick={() => setWrapUp(true)}>
        I am done: wrap up
      </Button>
    </>
  );
}

export function WorkTest({ token, initial, leaderboardUrl, api }: { token: string; initial: TestView; leaderboardUrl: string; api: Api }) {
  const [view, setView] = useState(initial);

  if (!view.started) {
    return (
      <Intro
        view={view}
        onStart={async () => {
          const { ok, reply } = await send('/api/test/start', JSON.stringify({ token }));
          if (ok) setView(reply as unknown as TestView);
          return ok ? '' : (reply.error ?? 'Something went wrong. Try again.');
        }}
      />
    );
  }
  if (view.result) return <Finished token={token} view={{ ...view, result: view.result }} setView={setView} leaderboardUrl={leaderboardUrl} />;
  return <Console token={token} view={view} setView={setView} api={api} />;
}

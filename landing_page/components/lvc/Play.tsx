'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { LVC_URL } from '@/lib/constants';
import { MAX_PROMPT_CHARS } from '@/lib/lvc/ai';
import type { View } from '@/lib/lvc/play';

type Action = 'prompt' | 'try' | 'submit';

const offClass = 'aria-disabled:cursor-not-allowed aria-disabled:opacity-50';
const wrapClass = 'h-auto min-h-11 whitespace-normal';
const primaryClass = `${wrapClass} bg-brand-primary text-base font-semibold text-dark-950 hover:bg-brand-primary-hover`;
const preClass = 'mt-2 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-md border border-white/10 bg-dark-950 p-3 text-sm';
const headingClass = 'mt-10 font-display text-xl font-semibold';
const errorClass = 'mt-3 text-sm text-red-400';
const json = (value: unknown) => JSON.stringify(value);
const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Bold and inline code, the only inline markdown the statements use. */
const inline = (line: string) =>
  line.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part, i) =>
    part.startsWith('**') ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : part.startsWith('`') ? (
      <code key={i} className="rounded bg-dark-950 px-1 text-sm">
        {part.slice(1, -1)}
      </code>
    ) : (
      part
    ),
  );

/** Statements are markdown with headings, lists and code blocks. */
function Statement({ text }: { text: string }) {
  return text.split(/```\w*\n?([\s\S]*?)```/).map((part, i) =>
    i % 2 ? (
      <pre key={i} className={preClass}>
        {part.trim()}
      </pre>
    ) : (
      part
        .trim()
        .split('\n')
        .map((line, j) =>
          line.startsWith('## ') ? (
            <h3 key={`${i}.${j}`} className="mt-6 font-semibold">
              {line.slice(3)}
            </h3>
          ) : (
            <p key={`${i}.${j}`} className={line ? 'whitespace-pre-wrap' : 'h-3'}>
              {inline(line)}
            </p>
          ),
        )
    ),
  );
}

/** How a game went: "8 runs, 2 prompts, 2 submissions". */
const breakdown = (view: View) => [count(view.tries.length, 'run'), count(view.prompts, 'prompt'), count(view.submissions.length, 'submission')].join(', ');

/** What a player sends to a friend. It never says what the hidden rules are, or who the player is. */
export function shareText(view: View, beat?: number): string {
  const problems = `${LVC_URL}/lvc/problems`;
  const text = !view.accepted
    ? [
        `${count(view.prompts, 'prompt')}, and this old system's secret rules still beat me.`,
        `Just asking the AI to "Implement it." passes ${view.lazy.passed} of ${view.hidden} tests. Can you do it?`,
        `${problems}/${view.slug}?utm_source=share`,
      ]
    : beat
      ? [`You needed ${beat} moves, I needed ${view.moves} (${breakdown(view)}).`, 'Rematch on the newest problem?', `${problems}?utm_source=reply`]
      : [
          `I found this old system's secret rules and got the AI to match them in ${view.moves} moves (${breakdown(view)}).${view.ai?.moves ? ` An AI player needed ${view.ai.moves}.` : ''}`,
          `Can you beat ${view.moves}?`,
          `${problems}/${view.slug}?beat=${view.moves}&utm_source=challenge`,
        ];
  return [`LeetVibeCode: ${view.title}`, ...text].join('\n');
}

/** The result against the friend who sent the link. */
function duel(view: View, beat: number) {
  if (!view.accepted) return `The challenger solved it in ${beat} moves. They win this one.`;
  if (view.moves === beat) return `The challenger needed ${beat} moves too. A draw.`;
  return `The challenger needed ${beat} moves. ${view.moves < beat ? `You win by ${beat - view.moves}` : `They win by ${view.moves - beat}`}.`;
}

/** The result against the AI player, once the game is over. */
function againstAi({ ai, accepted, moves }: View) {
  if (!ai?.moves) return 'An AI player did not solve it.';
  if (accepted && moves === ai.moves) return `An AI player needed ${ai.moves} moves too.`;
  return `An AI player needed ${ai.moves} moves.${accepted && moves < ai.moves ? ` You beat it by ${ai.moves - moves}.` : ''}`;
}

/** Reads what a player typed; `example` shows what it should look like. Phones type curly quotes, and nobody thinks to quote a plain name. */
export function parseInput(name: string, text: string, example: unknown): { value: unknown } | { error: string } {
  const typed = text.trim().replace(/[“”„]/g, '"').replace(/[‘’]/g, "'");
  // Digits without quotes are text too where the problem takes text.
  if (typeof example === 'string' && typed && !/["[\]{}]/.test(typed)) return { value: typed };
  // A list can come without its outer brackets, or without the last one.
  const isList = Array.isArray(example);
  for (const attempt of isList ? [typed, `[${typed}]`, `${typed}]`] : [typed]) {
    try {
      const value = JSON.parse(attempt);
      if (!isList || Array.isArray(value)) return { value };
    } catch {}
  }
  return { error: typeof example === 'number' ? `${name} must be a number, such as ${example}.` : `${name} should look like ${json(example)}.` };
}

/** `beat` is the moves of the friend who sent the link; `next` is how long until the next problem. */
export function Play({ initial, beat, next, aiOff, inIndonesia }: { initial: View; beat?: number; next?: string; aiOff?: boolean; inIndonesia?: boolean }) {
  const [view, setView] = useState(initial);
  const [busy, setBusy] = useState<Action | ''>('');
  const [latest, setLatest] = useState<Action | ''>('');
  const [error, setError] = useState<{ action: Action; text: string } | null>(null);
  const [prompt, setPrompt] = useState('');
  const box = useRef<HTMLTextAreaElement>(null);
  // An unsent prompt stays in this tab, so a reload or a look at the terms does not lose it.
  const draft = `lvc-draft-${initial.slug}`;
  useEffect(() => {
    try {
      // On a slow phone people type before the page is ready.
      const typed = box.current?.value;
      setPrompt((now) => now || typed || sessionStorage.getItem(draft) || '');
    } catch {} // storage is blocked
  }, [draft]);
  function write(text: string) {
    setPrompt(text);
    try {
      sessionStorage.setItem(draft, text);
    } catch {}
  }
  const [copied, setCopied] = useState('');
  // The input boxes start from a valid input, so nobody starts from an empty box.
  const [args, setArgs] = useState(() => {
    const start = initial.tries.at(-1)?.args ?? initial.starter ?? initial.examples[0]?.args;
    return initial.params.map((_, i) => json(start?.[i] ?? null));
  });

  // The last move removes its own button, so the keyboard moves on to the result.
  const result = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (latest && view.done) result.current?.focus();
  }, [latest, view.done]);
  // The answer lands above the prompt box, which on a phone is off the screen.
  const verdict = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (latest === 'prompt') verdict.current?.scrollIntoView?.({ block: 'nearest' });
  }, [latest]);
  // On a phone the run button can be the last thing on the screen, with its answer below it.
  const answer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (latest === 'try' || error?.action === 'try') answer.current?.scrollIntoView?.({ block: 'nearest' });
  }, [latest, error]);

  async function act(action: Action, body: object): Promise<boolean> {
    setBusy(action);
    setLatest('');
    setError(null);
    try {
      const response = await fetch(`/api/lvc/${action}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ slug: view.slug, ...body }),
      });
      const reply = await response.json().catch(() => null);
      if (response.ok && reply) {
        setView(reply);
        setLatest(action);
        return true;
      }
      setError({
        action,
        text: reply?.error ?? (response.status === 504 ? 'That took too long, so it was not counted. Try again.' : 'Something went wrong. Try again.'),
      });
    } catch {
      setError({ action, text: 'The connection dropped. Reload the page to see if this move counted. Your prompt is kept.' });
    } finally {
      setBusy('');
    }
    return false;
  }

  function runOldSystem() {
    const parsed: unknown[] = [];
    for (const [i, text] of args.entries()) {
      const input = parseInput(view.params[i], text, view.examples.at(-1)?.args?.[i]);
      if ('error' in input) return setError({ action: 'try', text: input.error });
      parsed.push(input.value);
    }
    void act('try', { args: parsed });
  }

  function share(text: string) {
    // Browsers inside other apps often have neither a share sheet nor a clipboard.
    const byHand = () => setCopied(`Copy this message:\n\n${text}`);
    if (matchMedia('(pointer: coarse)').matches && navigator.share) {
      return void navigator.share({ text }).catch((reason) => reason?.name !== 'AbortError' && byHand()); // AbortError: they closed it
    }
    if (!navigator.clipboard) return byHand();
    void navigator.clipboard.writeText(text).then(() => setCopied('Copied. Paste it anywhere.'), byHand);
  }

  /** aria-disabled, not disabled: a button that turns disabled while it works drops the keyboard's place on the page. */
  const press = (off: boolean, run: () => unknown) => ({ 'aria-disabled': busy !== '' || off, onClick: () => void (busy === '' && !off && run()) });
  const alert = (action: Action) =>
    error?.action === action && (
      <p role="alert" className={errorClass}>
        {error.text}
      </p>
    );
  const tooLong = prompt.length > MAX_PROMPT_CHARS;
  const triesLeft = view.maxTries - view.tries.length;
  const wrong = view.submissions.filter((s) => s.passed < s.total).length;
  const best = Math.max(0, ...view.submissions.map((s) => s.passed));
  const cases = [
    ...view.examples.map((c, i) => ({ ...c, label: `Example ${i + 1}` })),
    ...view.tries.map((c, i) => ({ ...c, label: `Your input ${i + 1}` })),
  ];
  const visible = view.run?.results ?? [];
  const failing = cases.filter((_, i) => visible[i] && !visible[i].passed).map((c) => c.label);
  const ready = visible.length > 0 && !failing.length;
  const lastTry = view.tries.at(-1);
  // The filled-in input is chosen so that the old system does not do what the statement promises: say so, only for that input.
  const odd =
    lastTry && view.lazy.plain !== undefined && json(lastTry.args) === json(view.starter) && json(lastTry.expected) !== json(view.lazy.plain);
  // Every statement tells the story first, then what the function must return.
  const [story, task] = view.statement.split(/^(?=Write a function)/m);
  const resubmit = view.submissions.at(-1)?.prompt === view.prompts;
  // Plain links on this page: with next/link, Back shows the game as it was when the page first opened.
  // Under both buttons that can be a player's first move: on a wide screen they are in different columns.
  // In full until the server has recorded a move, and again at the start of every problem: the legal review asks for both.
  const notice = view.moves === 0 && (
    <div className="mt-3 space-y-1 text-sm text-muted-foreground">
      <p>
        By playing you confirm that you are 18 or over and agree to our{' '}
        <a href="/terms" className="underline">
          terms
        </a>{' '}
        and{' '}
        <a href="/privacy" className="underline">
          privacy policy
        </a>
        . We store your games in Singapore under a random ID in a cookie, for a year after your last move, and your prompts go to
        an AI run by Cloudflare (United States). Do not put personal information in a prompt.
      </p>
      <details lang="id" open={inIndonesia}>
        <summary className="cursor-pointer">Bahasa Indonesia</summary>
        Dengan bermain, kamu menyatakan bahwa kamu berusia 18 tahun ke atas dan menyetujui{' '}
        <a href="/terms#id" className="underline">
          ketentuan
        </a>{' '}
        serta{' '}
        <a href="/privacy#id" className="underline">
          kebijakan privasi
        </a>{' '}
        kami. Kami menyimpan permainanmu di Singapura dengan ID acak dalam cookie, selama satu tahun setelah langkah terakhirmu, dan
        prompt-mu dikirim ke AI yang dijalankan Cloudflare (Amerika Serikat). Jangan menulis informasi pribadi di dalam prompt.
      </details>
    </div>
  );

  return (
    <>
      <h1 className="font-display text-3xl font-bold">{view.title}</h1>
      {aiOff && !view.done && (
        <p className="mt-4 rounded-md border border-brand-primary/50 p-3">
          The free AI has written all it can today. It is back at 00:00 UTC (07:00 in Jakarta). You can already run the old system and
          look for its rules: your progress is saved.
        </p>
      )}
      {beat && !view.done ? (
        <p className="mt-3 font-medium sm:text-lg">A friend found this old system&apos;s secret rules in {beat} moves. Can you do it in fewer?</p>
      ) : (
        <p className="mt-3 font-medium sm:text-lg">This old system has secret rules. Run it to find them, then tell the AI what to build.</p>
      )}
      <div className="mt-3 max-w-3xl">
        <Statement text={story} />
      </div>
      <div className="mt-4 grid grid-cols-1 gap-x-12 sm:mt-6 lg:grid-cols-2">
        <section aria-label="Problem">
          <h2 className="font-display text-xl font-semibold">
            {view.tries.length ? 'Run the old system' : 'Try it: the first input is filled in'}
          </h2>
          {view.params.map((name, i) => (
            <div key={name}>
              <Label htmlFor={`arg-${i}`} className="mt-3 block font-mono">
                {name} =
              </Label>
              <Textarea
                id={`arg-${i}`}
                value={args[i]}
                onChange={(event) => setArgs(args.map((a, j) => (j === i ? event.target.value : a)))}
                rows={Math.min(6, Math.ceil(args[i].length / 34) || 1)} // 34 letters fit in a line on a phone
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                className="mt-1.5 min-h-11 scroll-mt-12 bg-dark-950 py-2.5 font-mono text-sm"
              />
            </div>
          ))}
          <Button
            type="button"
            className={`mt-3 ${primaryClass} ${offClass}`}
            {...press(view.done || triesLeft === 0, runOldSystem)}
          >
            {busy === 'try' ? 'Running…' : view.tries.length ? `Run the old system (${triesLeft} left)` : 'Run the old system'}
          </Button>
          <div ref={answer} aria-live="polite" className="scroll-my-4">
            {alert('try')}
            {latest === 'try' && lastTry && (
              <div className="mt-3 rounded-md border border-brand-primary/50 p-3 [overflow-wrap:anywhere]">
                {odd && (
                  <p>
                    By the description: <code>{json(view.lazy.plain)}</code>
                  </p>
                )}
                <p>
                  The old system: <code>{json(lastTry.expected)}</code>
                </p>
                <p className="mt-2">
                  {odd && <strong>They differ: you are on to a secret rule. </strong>}
                  {triesLeft > 0 ? 'Change the input to test your idea, or ' : 'That was your last run. Now '}
                  <a href="#prompt" className="text-brand-primary underline underline-offset-4">
                    tell the AI
                  </a>{' '}
                  what you found.
                </p>
              </div>
            )}
          </div>
          {view.moves > 0 && (
            <>
              {latest !== 'try' && !view.done && (
                <p className="mt-2 text-sm text-muted-foreground">
                  Inputs the old system rejects don&apos;t use a run. Found the rules?{' '}
                  <a href="#prompt" className="text-brand-primary underline underline-offset-4">
                    Prompt the AI
                  </a>
                </p>
              )}
              <p className="mt-3 text-sm text-muted-foreground">
                Moves: {view.moves} · Prompts: {view.prompts} of {view.maxPrompts} · Runs of the old system: {view.tries.length} of {view.maxTries} ·
                Submissions: {view.submissions.length}
                {view.accepted && ' · Accepted'}
              </p>
            </>
          )}
          {notice}
          <details className="mt-6 text-sm text-muted-foreground">
            <summary className="cursor-pointer font-semibold text-foreground">How to play</summary>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>
                Every run, prompt and submission is one move. Solve it in the fewest moves. A wrong submission really costs two: itself
                and the prompt that fixes it.
              </li>
              <li>
                You can&apos;t type code. Tell the built-in AI what to do in words, up to {MAX_PROMPT_CHARS} characters a prompt and{' '}
                {view.maxPrompts} prompts in all. It writes and rewrites the code.
              </li>
              <li>
                The old system follows a few rules that the statement leaves out. Run it on inputs of your choice to find them: you
                get {view.maxTries} runs, and the examples are free.
              </li>
              <li>The examples and your inputs become tests you can see, with a ✓ when the AI&apos;s code matches the old system.</li>
              <li>Submit runs {view.hidden} hidden tests and tells you how many pass.</li>
              <li>Nobody checks how you play, and there are no prizes. Compare yourself with your friends and with the AI player.</li>
            </ul>
          </details>
          {task && (
            <>
              <h2 className={headingClass}>The task for the AI</h2>
              <Statement text={task} />
            </>
          )}

          <h2 className={headingClass}>Tests</h2>
          {view.run?.loadError && <p className={errorClass}>The AI&apos;s code does not run: {view.run.loadError}</p>}
          {cases.map((c, i) => {
            const result = view.run?.results[i];
            const input = view.params.map((name, j) => (view.params.length > 1 ? `${name} = ${json(c.args?.[j])}` : json(c.args?.[j]))).join(', ');
            return (
              <div key={i} className="mt-4 text-sm [overflow-wrap:anywhere]">
                <h3 className="font-semibold">
                  {c.label}
                  {result && (result.passed ? ' ✓' : ' ✗')}
                </h3>
                <p>
                  <code>{input}</code> → <code>{json(c.expected)}</code>
                </p>
                {result && !result.passed && (
                  <p className="text-red-400">
                    AI&apos;s code: <code>{result.error ?? result.output}</code>
                  </p>
                )}
              </div>
            );
          })}
        </section>

        <section aria-label="Your work">
          <h2 className="mt-10 font-display text-xl font-semibold lg:mt-0">{view.moves ? 'Prompt the AI' : 'Next: prompt the AI'}</h2>
          {view.moves === 0 && <p className="mt-2 text-muted-foreground">First run the old system and look for its rules. Then tell the AI here what to build.</p>}
          {view.turns.map((t, i) => (
            <div key={i} className="mt-4 text-sm">
              <p className="whitespace-pre-wrap break-words rounded-md bg-white/5 p-3">
                <span className="font-semibold">You:</span> {t.prompt}
              </p>
              <p className="mt-1 whitespace-pre-wrap break-words p-3">
                <span className="font-semibold">AI:</span> {t.reply || 'Here is the code.'}
              </p>
            </div>
          ))}
          <div ref={verdict} className={view.code ? `mt-4 scroll-my-4 rounded-md border p-4 ${ready ? 'border-brand-primary' : 'border-white/10'}` : ''}>
            <div aria-live="polite">
              {view.code && (
                <p className="font-semibold">
                  {latest === 'prompt' && 'The AI answered. '}
                  {view.run?.loadError
                    ? `Its code does not run: ${view.run.loadError}`
                    : `Its code passes ${visible.length - failing.length} of ${visible.length} tests you can see.`}
                </p>
              )}
              {latest === 'prompt' && !view.code && <p className="font-semibold">The AI answered without code. Read its answer above.</p>}
              {failing.length > 0 && <p className="mt-1 text-sm">Not yet: {failing.join(', ')}.</p>}
            </div>
            {view.code && !view.accepted && !(view.done && view.run?.loadError) && (
              <Button type="button" className={`mt-3 ${primaryClass} ${offClass}`} {...press(resubmit, () => act('submit', {}))}>
                {busy === 'submit' ? 'Checking…' : resubmit ? 'Submitted: change the code to submit again' : `Submit to ${view.hidden} hidden tests`}
              </Button>
            )}
            <div aria-live="polite">
              {alert('submit')}
              {view.submissions.map((s, i) => (
                <p key={i} className="mt-3 text-sm">
                  Submission {i + 1}, after prompt {s.prompt}:{' '}
                  {s.passed === s.total ? <strong>Accepted</strong> : `${s.passed} of ${s.total} hidden tests pass.`}
                </p>
              ))}
              {wrong > 0 && !view.done && (
                <p className="mt-1 text-sm">
                  Some rules are still missing, or the AI got one wrong.{' '}
                  <a href="#arg-0" className="text-brand-primary underline underline-offset-4">
                    Run more inputs
                  </a>
                  , then prompt again.
                </p>
              )}
            </div>
          </div>
          {view.done && (
            <div className="mt-6 rounded-md border border-brand-primary/50 p-4">
              <h2 ref={result} tabIndex={-1} className="font-display text-xl font-semibold">
                {view.accepted
                  ? `Accepted in ${view.moves} moves`
                  : `Out of prompts. ${view.submissions.length ? `Your best: ${best} of ${view.hidden} hidden tests` : !view.code || view.run?.loadError ? 'The AI left no code that runs' : 'Submit the code to see how it does'}`}
              </h2>
              {view.accepted && <p className="mt-1 text-sm text-muted-foreground">{breakdown(view)}</p>}
              {beat && <p className="mt-3 font-semibold">{duel(view, beat)}</p>}
              <p className="mt-3">{againstAi(view)}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                The prompt &quot;Implement it.&quot; alone passes {view.lazy.passed} of {view.hidden} hidden tests.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                {view.accepted && beat && (
                  <Button type="button" className={primaryClass} onClick={() => share(shareText(view, beat))}>
                    Answer the challenger
                  </Button>
                )}
                <Button
                  type="button"
                  variant={view.accepted && !beat ? undefined : 'outline'}
                  className={view.accepted && !beat ? primaryClass : 'h-11'}
                  onClick={() => share(shareText(view))}
                >
                  {view.accepted ? 'Challenge a friend' : 'Share your result'}
                </Button>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">The message shows your result and nothing about who you are.</p>
              <p role="status" className="mt-2 select-text whitespace-pre-wrap text-sm [overflow-wrap:anywhere]">
                {copied}
              </p>
              {next && <p className="mt-4 text-sm">The next problem comes in {next}.</p>}
              <p className="mt-4 text-sm">
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Back would show an old game */}
                <a href="/lvc/problems" className="text-brand-primary underline underline-offset-4">
                  See all your results
                </a>{' '}
                or{' '}
                <a href={`${LVC_URL}/#challenge`} className="text-brand-primary underline underline-offset-4">
                  take the scored challenge
                </a>
                .
              </p>
            </div>
          )}
          {!view.done && (
            <>
              <Label htmlFor="prompt" className="mt-6 block">
                Prompt {view.prompts + 1} of {view.maxPrompts}: what should the code do?
              </Label>
              <Textarea
                id="prompt"
                ref={box}
                value={prompt}
                onChange={(event) => write(event.target.value)}
                rows={5}
                aria-describedby="prompt-length"
                className="mt-2 scroll-mt-12 bg-dark-950"
              />
              <p id="prompt-length" className={`mt-1 text-xs ${tooLong ? 'text-red-400' : 'text-muted-foreground'}`}>
                {prompt.length} of {MAX_PROMPT_CHARS} characters{tooLong && ': shorten it to send it'}
              </p>
              <Button
                type="button"
                variant={view.moves ? undefined : 'outline'} // before the first move only the run button stands out
                className={`mt-3 ${view.moves ? primaryClass : wrapClass} ${offClass}`}
                {...press(!prompt.trim() || tooLong || Boolean(aiOff), async () => (await act('prompt', { prompt })) && box.current?.value === prompt && write(''))}
              >
                {busy === 'prompt' ? 'The AI is writing…' : aiOff ? 'The AI is back at 00:00 UTC' : 'Send'}
              </Button>
              <div aria-live="polite">
                {busy === 'prompt' && <p className="mt-2 text-sm text-muted-foreground">Usually a few seconds, at most 45.</p>}
                {alert('prompt')}
              </div>
              {notice}
            </>
          )}
          {view.moves > 0 && (
            <p className="mt-3 text-sm text-muted-foreground">
              {!view.done && "Don't put personal information in a prompt. "}
              <a href="/terms" className="underline">
                Terms
              </a>{' '}
              ·{' '}
              <a href="/privacy" className="underline">
                Privacy
              </a>
            </p>
          )}

          <h2 className={headingClass}>The AI&apos;s code</h2>
          {view.code ? (
            <pre tabIndex={0} role="region" aria-label="The AI's code" className={preClass}>
              {view.code}
            </pre>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">No code yet: send your first prompt.</p>
          )}
        </section>
      </div>
    </>
  );
}

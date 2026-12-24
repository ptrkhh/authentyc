'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { LVC_URL } from '@/lib/constants';
import { MAX_PROMPT_CHARS } from '@/lib/lvc/ai';
import type { View } from '@/lib/lvc/play';

type Action = 'prompt' | 'try' | 'submit';

const offClass = 'aria-disabled:cursor-not-allowed aria-disabled:opacity-50';
const primaryClass = 'h-11 bg-brand-primary text-base font-semibold text-dark-950 hover:bg-brand-primary-hover';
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

/** What a player shares: their result, the AI agent's, and the link. It never says what the hidden rules are. */
export function shareText(view: View): string {
  const wrong = view.submissions.filter((s) => s.passed < s.total).length;
  const ai = view.lines?.ai;
  return [
    `LeetVibeCode: ${view.title}`,
    view.accepted ? `Accepted with ${count(view.prompts, 'prompt')} and ${count(wrong, 'wrong submission')}.` : `Not solved in ${count(view.prompts, 'prompt')}.`,
    ai && (ai.accepted ? `An AI agent needed ${count(ai.prompts, 'prompt')} and ${count(ai.wrong, 'wrong submission')}.` : 'An AI agent did not solve it.'),
    `${LVC_URL}/lvc/problems/${view.slug}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function Play({ initial }: { initial: View }) {
  const [view, setView] = useState(initial);
  const [busy, setBusy] = useState<Action | ''>('');
  const [latest, setLatest] = useState<Action | ''>('');
  const [error, setError] = useState<{ action: Action; text: string } | null>(null);
  const [prompt, setPrompt] = useState('');
  const [copied, setCopied] = useState('');
  // The input boxes start from example 1, so a player edits a valid input instead of writing JSON from scratch.
  const [args, setArgs] = useState(() => initial.params.map((_, i) => json(initial.examples[0]?.args?.[i] ?? null)));

  // The last move removes its own button, so the keyboard moves on to the result.
  const result = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (latest && view.done) result.current?.focus();
  }, [latest, view.done]);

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
      setError({ action, text: 'Could not reach the server. Check your connection and try again.' });
    } finally {
      setBusy('');
    }
    return false;
  }

  function runOldSystem() {
    const parsed: unknown[] = [];
    for (const [i, text] of args.entries()) {
      try {
        parsed.push(JSON.parse(text));
      } catch {
        return setError({ action: 'try', text: `${view.params[i]} is not valid JSON. Put text in "double quotes".` });
      }
    }
    void act('try', { args: parsed });
  }

  /** aria-disabled, not disabled: a button that turns disabled while it works drops the keyboard's place on the page. */
  const press = (off: boolean, run: () => unknown) => ({ 'aria-disabled': busy !== '' || off, onClick: () => void (busy === '' && !off && run()) });
  const alert = (action: Action) =>
    error?.action === action && (
      <p role="alert" className={errorClass}>
        {error.text}
      </p>
    );
  const triesLeft = view.maxTries - view.tries.length;
  const wrong = view.submissions.filter((s) => s.passed < s.total).length;
  const best = Math.max(0, ...view.submissions.map((s) => s.passed));
  const cases = [
    ...view.examples.map((c, i) => ({ ...c, label: `Example ${i + 1}` })),
    ...view.tries.map((c, i) => ({ ...c, label: `Your input ${i + 1}` })),
  ];
  const visible = view.run?.results ?? [];
  const lastTry = view.tries.at(-1);
  const resubmit = view.submissions.at(-1)?.prompt === view.prompts;

  return (
    <>
      <h1 className="font-display text-3xl font-bold">{view.title}</h1>
      <p className="mt-2 text-sm text-muted-foreground">{[view.difficulty, ...view.tags].join(' · ')}</p>
      <p className="mt-4 rounded-md border border-white/10 p-3 text-sm">
        Prompts: {view.prompts} of {view.maxPrompts} · Runs of the old system: {view.tries.length} of {view.maxTries} ·
        Submissions: {view.submissions.length}
        {view.accepted && ' · Accepted'}
      </p>
      <details open={initial.prompts === 0} className="mt-4 text-sm text-muted-foreground">
        <summary className="cursor-pointer font-semibold text-foreground">How to play</summary>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>
            You can&apos;t type code. Tell the built-in AI what to do in words, up to {MAX_PROMPT_CHARS} characters a prompt and{' '}
            {view.maxPrompts} prompts in all. It writes and rewrites the code.
          </li>
          <li>
            The old system follows a few rules that the statement leaves out. Run it on inputs of your choice to find them: you
            get {view.maxTries} runs, and the examples are free.
          </li>
          <li>The examples and your inputs become tests you can see, with a ✓ when the AI&apos;s code matches the old system.</li>
          <li>
            Submit runs {view.hidden} hidden tests and tells you how many pass. The best result is Accepted with the fewest
            prompts, then the fewest wrong submissions.
          </li>
        </ul>
      </details>
      <p className="mt-4 text-sm text-muted-foreground">
        By playing you confirm that you are 18 or over and agree to our{' '}
        <Link href="/terms" className="underline">
          terms
        </Link>{' '}
        and{' '}
        <Link href="/privacy" className="underline">
          privacy policy
        </Link>
        . We store your games in Singapore under a random ID in a cookie, for a year after your last move, and your prompts go to
        an AI run by Cloudflare (United States). Do not put personal information in a prompt.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-x-12 lg:grid-cols-2">
        <section aria-label="Problem">
          <Statement text={view.statement} />

          <h2 className={headingClass}>Run the old system</h2>
          {view.params.map((name, i) => (
            <div key={name}>
              <Label htmlFor={`arg-${i}`} className="mt-4 block font-mono">
                {name} =
              </Label>
              <Textarea
                id={`arg-${i}`}
                value={args[i]}
                onChange={(event) => setArgs(args.map((a, j) => (j === i ? event.target.value : a)))}
                rows={4}
                spellCheck={false}
                className="mt-2 bg-dark-950 font-mono text-sm"
              />
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            className={`mt-3 h-11 ${offClass}`}
            {...press(view.done || triesLeft === 0, runOldSystem)}
          >
            {busy === 'try' ? 'Running…' : `Run the old system (${triesLeft} left)`}
          </Button>
          <p className="mt-2 text-sm text-muted-foreground">Inputs the old system rejects don&apos;t use a run.</p>
          <div aria-live="polite">
            {alert('try')}
            {latest === 'try' && lastTry && (
              <p className="mt-3 break-all text-sm">
                Your input {view.tries.length}, old system: <code>{json(lastTry.expected)}</code>
              </p>
            )}
          </div>

          <h2 className={headingClass}>Tests</h2>
          {view.run?.loadError && <p className={errorClass}>The AI&apos;s code does not run: {view.run.loadError}</p>}
          {cases.map((c, i) => {
            const result = view.run?.results[i];
            return (
              <div key={i} className="mt-5">
                <h3 className="text-sm font-semibold">
                  {c.label}
                  {result && (result.passed ? ' ✓' : ' ✗')}
                </h3>
                <pre className={preClass}>{view.params.map((name, j) => `${name} = ${json(c.args?.[j])}`).join('\n')}</pre>
                <p className="mt-2 break-all text-sm">
                  Old system: <code>{json(c.expected)}</code>
                </p>
                <p className="break-all text-sm">
                  AI&apos;s code: <code>{result ? (result.error ?? result.output) : view.code ? 'not run' : 'no code yet'}</code>
                </p>
              </div>
            );
          })}
        </section>

        <section aria-label="Your work">
          <h2 className="mt-10 font-display text-xl font-semibold lg:mt-0">Prompt the AI</h2>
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
          {!view.done && (
            <>
              <Label htmlFor="prompt" className="mt-6 block">
                Prompt {view.prompts + 1} of {view.maxPrompts}: what should the code do?
              </Label>
              <Textarea
                id="prompt"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                rows={5}
                maxLength={MAX_PROMPT_CHARS}
                className="mt-2 bg-dark-950"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                {prompt.length} of {MAX_PROMPT_CHARS} characters
              </p>
              <Button
                type="button"
                className={`mt-3 ${primaryClass} ${offClass}`}
                {...press(!prompt.trim(), async () => (await act('prompt', { prompt })) && setPrompt(''))}
              >
                {busy === 'prompt' ? 'The AI is writing…' : 'Send'}
              </Button>
              {busy === 'prompt' && <p className="mt-2 text-sm text-muted-foreground">This takes about 10 to 30 seconds.</p>}
            </>
          )}
          <div aria-live="polite">
            {alert('prompt')}
            {latest === 'prompt' && (
              <p className="mt-3 text-sm">
                The AI answered.{' '}
                {view.run?.loadError
                  ? 'Its code does not run.'
                  : view.code && `Its code passes ${visible.filter((r) => r.passed).length} of ${visible.length} tests you can see.`}
              </p>
            )}
          </div>

          <h2 className={headingClass}>The AI&apos;s code</h2>
          {view.code ? (
            <pre className={preClass}>{view.code}</pre>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">No code yet: send your first prompt.</p>
          )}

          <h2 className={headingClass}>Submit</h2>
          {!view.accepted && (
            <Button
              type="button"
              className={`mt-3 ${primaryClass} ${offClass}`}
              {...press(!view.code || resubmit, () => act('submit', {}))}
            >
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
          </div>

          {view.lines ? (
            <div className="mt-10 rounded-md border border-brand-primary/50 p-4">
              <h2 ref={result} tabIndex={-1} className="font-display text-xl font-semibold">
                {view.accepted
                  ? `Accepted with ${count(view.prompts, 'prompt')}, ${count(view.tries.length, 'run')} of the old system and ${count(wrong, 'wrong submission')}`
                  : `Out of prompts. ${view.submissions.length ? `Your best: ${best} of ${view.hidden} hidden tests` : 'Submit the code to see how it does'}`}
              </h2>
              <p className="mt-3 text-sm">On this problem:</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                <li>
                  The prompt &quot;Implement it.&quot; alone passes {view.lines.lazy.passed} of {view.lines.lazy.total} hidden tests.
                </li>
                <li>
                  An AI agent prompting the same AI{' '}
                  {view.lines.ai.accepted
                    ? `got Accepted with ${count(view.lines.ai.prompts, 'prompt')}, ${count(view.lines.ai.probes, 'run')} of the old system and ${count(view.lines.ai.wrong, 'wrong submission')}.`
                    : 'was not Accepted.'}
                </li>
              </ul>
              <Button
                type="button"
                variant="outline"
                className="mt-4 h-11"
                onClick={() =>
                  navigator.clipboard.writeText(shareText(view)).then(
                    () => setCopied('Copied. Paste it anywhere.'),
                    () => setCopied('Your browser blocked copying.'),
                  )
                }
              >
                Copy your result to share
              </Button>
              <p role="status" className="mt-2 text-sm text-muted-foreground">
                {copied}
              </p>
              <p className="mt-4 text-sm">
                <Link href="/lvc/problems" className="text-brand-primary underline underline-offset-4">
                  Try another problem
                </Link>{' '}
                or{' '}
                <a href={LVC_URL} className="text-brand-primary underline underline-offset-4">
                  take the scored challenge
                </a>
                .
              </p>
            </div>
          ) : (
            <p className="mt-10 text-sm text-muted-foreground">
              When you finish (Accepted, or out of prompts) you&apos;ll see how the prompt &quot;Implement it.&quot; alone and an AI
              agent did on this problem.
            </p>
          )}
        </section>
      </div>
    </>
  );
}

'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { LVC_URL } from '@/lib/constants';
import type { Lang } from '@/lib/copy';
import { MAX_PROMPT_CHARS } from '@/lib/lvc/ai';
import type { View } from '@/lib/lvc/play';
import { inLang, judgeSays, ONLY_ID, STRINGS } from '@/lib/lvc/strings';
import { Rich } from './Rich';

type Action = 'prompt' | 'try' | 'submit' | 'hand';

const offClass = 'aria-disabled:cursor-not-allowed aria-disabled:opacity-50';
const wrapClass = 'h-auto min-h-11 whitespace-normal';
const primaryClass = `${wrapClass} bg-brand-primary text-base font-semibold text-dark-950 hover:bg-brand-primary-hover`;
const preClass = 'mt-2 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-md border border-white/10 bg-dark-950 p-3 text-sm';
const headingClass = 'mt-10 font-display text-xl font-semibold';
const errorClass = 'mt-3 text-sm text-red-400';
const utcDay = () => new Date().toISOString().slice(0, 10);
const json = (value: unknown) => JSON.stringify(value);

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
            <p key={`${i}.${j}`} className={line ? 'whitespace-pre-wrap' : 'h-2 sm:h-3'}>
              {inline(line)}
            </p>
          ),
        )
    ),
  );
}

/** How a game went: "8 runs, 2 prompts, 2 submissions". */
const breakdown = (view: View, lang: Lang) => STRINGS[lang].play.breakdown(view.tries.length, view.prompts, view.submissions.length, view.checks.length);
/** Solved by hand and Accepted are different results, so their moves are never compared. */
const how = (byHand: unknown, lang: Lang) => (byHand ? STRINGS[lang].play.byHand : STRINGS[lang].play.withAi);

/** What a player sends to a friend. It never says what the hidden rules are, or who the player is. */
export function shareText(view: View, beat?: number, beatByHand?: boolean, lang: Lang = 'en'): string {
  const t = STRINGS[lang].share;
  const problems = LVC_URL + inLang('/lvc/problems', lang);
  const { byHand } = view;
  const text = byHand && !beat
    ? [
        byHand.prompts ? t.byHand(byHand.moves) : t.withoutAi(byHand.moves),
        t.canYouFind,
        `${problems}/${view.slug}?beat=${byHand.moves}&by=hand&utm_source=challenge`,
      ]
    : beat && (byHand || (beatByHand && view.accepted))
    ? [t.different(beat, how(beatByHand, lang), byHand?.moves ?? view.moves, how(byHand, lang)), t.rematch, `${problems}?utm_source=reply`]
    : !view.accepted
    ? [t.lost(view.prompts), t.lazy(view.lazy.passed, view.hidden), `${problems}/${view.slug}?utm_source=share`]
    : beat
      ? [t.against(beat, view.moves, breakdown(view, lang)), t.rematch, `${problems}?utm_source=reply`]
      : [
          `${t.won(view.moves, breakdown(view, lang))}${view.ai?.moves ? ` ${t.aiNeeded(view.ai.moves)}` : ''}`,
          t.canYouBeat(view.moves),
          `${problems}/${view.slug}?beat=${view.moves}&utm_source=challenge`,
        ];
  return [`LeetVibeCode: ${view.title}`, ...text].join('\n');
}

/** The result against the friend who sent the link. */
function duel(view: View, beat: number, beatByHand = false, lang: Lang) {
  const t = STRINGS[lang].play;
  const { byHand } = view;
  const moves = byHand?.moves ?? view.moves;
  if (!view.accepted && !byHand) return beatByHand ? t.theyWinByHand(beat) : t.theyWin(beat);
  if (Boolean(byHand) !== beatByHand) return t.noWinner(how(beatByHand, lang), beat, how(byHand, lang), moves);
  if (moves === beat) return t.draw(beat);
  return moves < beat ? t.youWinBy(beat, beat - moves) : t.theyWinBy(beat, moves - beat);
}

/** The result against the AI player, once the game is over. */
function againstAi({ ai, accepted, moves }: View, lang: Lang) {
  const t = STRINGS[lang].play;
  if (!ai?.moves) return t.aiFailed;
  if (accepted && moves === ai.moves) return t.aiSame(ai.moves);
  return `${t.aiNeeded(ai.moves)}${accepted && moves < ai.moves ? ` ${t.youBeatIt(ai.moves - moves)}` : ''}`;
}

/** Reads what a player typed; `example` shows what it should look like. Phones type curly quotes, and nobody thinks to quote a plain name. */
export function parseInput(name: string, text: string, example: unknown, lang: Lang = 'en'): { value: unknown } | { error: string } {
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
  const { mustBeNumber, shouldLookLike } = STRINGS[lang].play;
  return { error: (typeof example === 'number' ? mustBeNumber : shouldLookLike)(name, json(example)) };
}

/** `beat` is the moves of the friend who sent the link, by hand or not; `next` is how long until the next problem. */
export function Play({ lang = 'en', initial, beat, beatByHand, next, aiOff, inIndonesia }: { lang?: Lang; initial: View; beat?: number; beatByHand?: boolean; next?: string; aiOff?: boolean; inIndonesia?: boolean }) {
  const t = STRINGS[lang].play;
  const [view, setView] = useState(initial);
  const [busy, setBusy] = useState<Action | ''>('');
  const [latest, setLatest] = useState<Action | ''>('');
  const [error, setError] = useState<{ action: Action; text: string } | null>(null);
  // The day on which the AI is off: it can go off while the page is open, and a page left open past 00:00 UTC must let players prompt again.
  const [offDay, setOffDay] = useState(aiOff ? utcDay() : '');
  const off = offDay === utcDay();
  const checkDay = () => setOffDay((day) => (day === utcDay() ? day : ''));
  useEffect(() => {
    document.addEventListener('visibilitychange', checkDay);
    return () => document.removeEventListener('visibilitychange', checkDay);
  }, []);
  const [answers, setAnswers] = useState(['', '', '', '', '']);
  const [checked, setChecked] = useState(''); // the answers last sent, after the number of the check that they make
  const [prompt, setPrompt] = useState('');
  const box = useRef<HTMLTextAreaElement>(null);
  // An unsent prompt and the answers by hand stay in this tab, so a reload or a look at the terms does not lose them.
  const draft = `lvc-draft-${initial.slug}`;
  const handDraft = `lvc-hand-${initial.slug}`;
  const handChecked = `${handDraft}-checked`;
  useEffect(() => {
    try {
      // On a slow phone people type before the page is ready.
      const typed = box.current?.value;
      const saved = sessionStorage.getItem(draft) ?? '';
      // A page reloaded while the AI was writing still holds the prompt that was sent.
      setPrompt((now) => now || typed || (saved.trim() === initial.turns.at(-1)?.prompt ? '' : saved));
      const answered = JSON.parse(sessionStorage.getItem(handDraft) ?? 'null');
      if (answered) setAnswers((now) => (now.some(Boolean) ? now : answered));
      setChecked((now) => now || (sessionStorage.getItem(handChecked) ?? ''));
    } catch {} // storage is blocked
  }, [draft, handDraft, handChecked, initial.turns]);
  function write(text: string) {
    setPrompt(text);
    try {
      sessionStorage.setItem(draft, text);
    } catch {}
  }
  function writeAnswer(i: number, text: string) {
    const next = answers.map((a, j) => (j === i ? text : a));
    setAnswers(next);
    try {
      sessionStorage.setItem(handDraft, json(next));
    } catch {}
  }
  useEffect(() => {
    try {
      if (view.byHand || view.done) [handDraft, handChecked].forEach((key) => sessionStorage.removeItem(key));
    } catch {}
  }, [handDraft, handChecked, view.byHand, view.done]);
  const [copied, setCopied] = useState('');
  // The input boxes start from a valid input, so nobody starts from an empty box.
  const [args, setArgs] = useState(() => {
    const start = initial.tries.at(-1)?.args ?? initial.starter ?? initial.examples[0]?.args;
    return initial.params.map((_, i) => json(start?.[i] ?? null));
  });

  // The last move removes its own button, so the keyboard moves on to the result.
  const result = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (latest && (view.done || (latest === 'hand' && view.byHand))) {
      result.current?.focus();
      result.current?.scrollIntoView?.({ block: 'center' }); // so that the button to challenge a friend shows too
    }
  }, [latest, view.done, view.byHand]);
  // The answer lands above the prompt box, which on a phone is off the screen.
  const verdict = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (latest === 'prompt') verdict.current?.scrollIntoView?.({ block: 'nearest' });
  }, [latest]);
  // On a phone the run button can be the last thing on the screen, with its answer below it.
  const answer = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (latest === 'try') answer.current?.scrollIntoView?.({ block: 'nearest' });
  }, [latest]);
  // When the AI goes off, "Solve it by hand" appears above the button and pushes its message off the screen.
  const problem = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error) problem.current?.scrollIntoView?.({ block: 'nearest' });
  }, [error]);

  async function act(action: Action, body: object): Promise<boolean> {
    setBusy(action);
    setLatest('');
    setError(null);
    try {
      const response = await fetch(`/api/lvc/${action}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-lang': lang },
        body: JSON.stringify({ slug: view.slug, ...body }),
      });
      const reply = await response.json().catch(() => null);
      if (response.ok && reply) {
        setView(reply);
        setLatest(action);
        return true;
      }
      if (reply && 'aiOff' in reply) setOffDay(reply.aiOff ? utcDay() : '');
      setError({
        action,
        text: reply?.error ?? (response.status === 504 ? t.tookTooLong : STRINGS[lang].errors.generic),
      });
    } catch {
      setError({ action, text: action === 'hand' ? t.droppedAnswers : t.droppedPrompt });
    } finally {
      setBusy('');
    }
    return false;
  }

  function runOldSystem() {
    const parsed: unknown[] = [];
    for (const [i, text] of args.entries()) {
      const input = parseInput(view.params[i], text, view.examples.at(-1)?.args?.[i], lang);
      if ('error' in input) return setError({ action: 'try', text: input.error });
      parsed.push(input.value);
    }
    void act('try', { args: parsed });
  }

  function share(text: string) {
    // Browsers inside other apps often have neither a share sheet nor a clipboard.
    const byHand = () => setCopied(`${t.copyThis}\n\n${text}`);
    if (matchMedia('(pointer: coarse)').matches && navigator.share) {
      return void navigator.share({ text }).catch((reason) => reason?.name !== 'AbortError' && byHand()); // AbortError: they closed it
    }
    if (!navigator.clipboard) return byHand();
    void navigator.clipboard.writeText(text).then(() => setCopied(t.copied), byHand);
  }

  /** aria-disabled, not disabled: a button that turns disabled while it works drops the keyboard's place on the page. */
  const press = (off: boolean, run: () => unknown) => ({
    'aria-disabled': busy !== '' || off,
    onClick: () => {
      checkDay();
      if (busy === '' && !off) void run();
    },
  });
  const alert = (action: Action) =>
    error?.action === action && (
      <p ref={problem} role="alert" className={`scroll-my-4 ${errorClass}`}>
        {error.text}
      </p>
    );
  const tooLong = prompt.length > MAX_PROMPT_CHARS;
  const triesLeft = view.maxTries - view.tries.length;
  const wrong = view.submissions.filter((s) => s.passed < s.total).length;
  const best = Math.max(0, ...view.submissions.map((s) => s.passed));
  const cases = [
    ...view.examples.map((c, i) => ({ ...c, label: t.example(i + 1) })),
    ...view.tries.map((c, i) => ({ ...c, label: t.yourInput(i + 1) })),
  ];
  const visible = view.run?.results ?? [];
  const failing = cases.filter((_, i) => visible[i] && !visible[i].passed).map((c) => c.label);
  const ready = visible.length > 0 && !failing.length;
  const lastTry = view.tries.at(-1);
  // The filled-in input is chosen so that the old system does not do what the statement promises: say so, only for that input.
  const odd =
    lastTry && view.lazy.plain !== undefined && json(lastTry.args) === json(view.starter) && json(lastTry.expected) !== json(view.lazy.plain);
  // Every statement tells the story first, then what the function must return.
  const statementLang = view.untranslated ? 'en' : lang;
  const [story, task] = view.statement.split(new RegExp(`^(?=${STRINGS[statementLang].play.taskStart})`, 'm'));
  const loadError = view.run?.loadError && judgeSays(view.run.loadError, lang);
  const solved = view.accepted || view.byHand !== null;
  const checksLeft = view.maxChecks - view.checks.length;
  // Saved before the reply, so that a reload after a dropped connection knows too which answers were checked.
  const asCheck = (n: number) => json([n, ...answers]);
  const rechecked = checked === asCheck(view.checks.length);
  function checkAnswers() {
    const sent = asCheck(view.checks.length + 1);
    setChecked(sent);
    try {
      sessionStorage.setItem(handChecked, sent);
    } catch {}
    return act('hand', { answers });
  }
  // Inputs opened while the AI was off stay open after it is back.
  const showByHand = !view.done && !view.byHand && (off || (view.hand !== null && checksLeft > 0));
  const offerByHand = showByHand && off && checksLeft > 0;
  const resubmit = view.submissions.at(-1)?.prompt === view.prompts;
  // Plain links on this page: with next/link, Back shows the game as it was when the page first opened.
  // Under both buttons that can be a player's first move: on a wide screen they are in different columns.
  // In full until the server has recorded a move, and again at the start of every problem: the legal review asks for both.
  const notice = view.moves === 0 && (
    <div className="mt-3 space-y-1 text-sm text-muted-foreground">
      <p>
        <Rich text={t.notice} className="underline" />
      </p>
      {lang === 'en' && (
        <details lang="id" open={inIndonesia}>
          <summary className="cursor-pointer">Bahasa Indonesia</summary>
          <Rich text={STRINGS.id.play.notice} className="underline" />
        </details>
      )}
    </div>
  );

  return (
    <>
      <h1 className="font-display text-2xl font-bold sm:text-3xl">{view.title}</h1>
      {off && showByHand && (
        <p className="mt-2 rounded-md border border-brand-primary/50 px-2 py-1 text-sm sm:mt-3 sm:px-3 sm:py-2">
          {t.aiBack} {offerByHand && <Rich text={t.solveByHandLink} />}
        </p>
      )}
      {beat && !view.done && !view.byHand ? (
        <p className="mt-2 font-medium leading-snug sm:mt-3 sm:text-lg">
          {beatByHand ? t.friendByHand(beat) : t.friend(beat)}
        </p>
      ) : (
        <p className="mt-2 font-medium leading-snug sm:mt-3 sm:text-lg">{offerByHand ? t.goalByHand : t.goal}</p>
      )}
      {view.untranslated && <p className="mt-2 text-sm text-muted-foreground">{ONLY_ID.untranslated}</p>}
      <div lang={statementLang} className="mt-2 max-w-3xl leading-snug sm:mt-3 sm:leading-normal">
        <Statement text={story} />
      </div>
      <div className="mt-2 grid grid-cols-1 gap-x-12 sm:mt-6 lg:grid-cols-2">
        <section aria-label={t.problem}>
          <h2 className="font-display text-xl font-semibold">
            {view.tries.length ? t.runTitle : t.firstRun}
          </h2>
          {view.params.map((name, i) => (
            <div key={name}>
              <Label htmlFor={`arg-${i}`} className="mt-2 block font-mono sm:mt-3">
                {name} =
              </Label>
              <Textarea
                id={`arg-${i}`}
                value={args[i]}
                onChange={(event) => setArgs(args.map((a, j) => (j === i ? event.target.value : a)))}
                rows={Math.min(6, Math.ceil(args[i].length / 24) || 1)} // a guess, for browsers without field-sizing
                spellCheck={false}
                autoCapitalize="off"
                autoCorrect="off"
                className="mt-1 max-h-44 min-h-11 scroll-mt-12 [field-sizing:content] bg-dark-950 py-2 font-mono sm:mt-1.5 sm:py-2.5"
              />
            </div>
          ))}
          <Button
            type="button"
            className={`mt-2 sm:mt-3 ${primaryClass} ${offClass}`}
            {...press(view.done || triesLeft === 0, runOldSystem)}
          >
            {busy === 'try' ? t.running : view.tries.length ? t.runLeft(triesLeft) : t.run}
          </Button>
          <div ref={answer} aria-live="polite" className="scroll-my-4">
            {alert('try')}
            {latest === 'try' && lastTry && (
              <div className="mt-3 rounded-md border border-brand-primary/50 p-3 [overflow-wrap:anywhere]">
                {odd && (
                  <p>
                    {t.byDescription} <code>{json(view.lazy.plain)}</code>
                  </p>
                )}
                <p>
                  {t.oldSystem} <code>{json(lastTry.expected)}</code>
                </p>
                <p className="mt-2">
                  {odd && <strong>{t.differ} </strong>}
                  <Rich text={triesLeft > 0 ? (offerByHand ? t.nextByHand : t.nextPrompt) : offerByHand ? t.lastRunByHand : t.lastRunPrompt} />
                </p>
              </div>
            )}
          </div>
          {view.moves > 0 && (
            <>
              {latest !== 'try' && !view.done && (
                <p className="mt-2 text-sm text-muted-foreground">
                  <Rich text={offerByHand ? t.foundByHand : t.foundPrompt} />
                </p>
              )}
              <p className="mt-3 text-sm text-muted-foreground">
                {[
                  t.counters(view.moves, view.prompts, view.maxPrompts, view.tries.length, view.maxTries, view.submissions.length),
                  view.hand && t.checksCounter(view.checks.length, view.maxChecks),
                  view.accepted ? t.accepted : view.byHand && t.solvedByHand,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </>
          )}
          {notice}
          <details className="mt-6 text-sm text-muted-foreground">
            <summary className="cursor-pointer font-semibold text-foreground">{t.howTitle}</summary>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              {t.how(MAX_PROMPT_CHARS, view.maxPrompts, view.maxTries, view.hidden).map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
          </details>
          {task && (
            <>
              <h2 className={headingClass}>{t.task}</h2>
              <div lang={statementLang}>
                <Statement text={task} />
              </div>
            </>
          )}

          <h2 className={headingClass}>{t.tests}</h2>
          {loadError && <p className={errorClass}>{t.codeDoesNotRun(loadError)}</p>}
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
                    {t.codeSays} <code>{result.error ? judgeSays(result.error, lang) : result.output}</code>
                  </p>
                )}
              </div>
            );
          })}
        </section>

        <section aria-label={t.work}>
          {showByHand && (
            <>
              <h2 id="by-hand" className={`${headingClass} lg:mt-0`}>
                {view.moves || !off ? t.byHandTitle : t.byHandNext}
              </h2>
              <p className="mt-2">{t.byHandIntro(view.maxChecks)}</p>
              {view.hand ? (
                <>
                  <p className="mt-2 text-sm text-muted-foreground [overflow-wrap:anywhere]">
                    {t.writeLike} <code>{json(view.examples[0]?.expected)}</code>. {t.writeLikeAfter}
                  </p>
                  {view.hand.map((args, i) => (
                    <div key={i}>
                      <Label htmlFor={`answer-${i}`} className="mt-4 block font-mono leading-normal [overflow-wrap:anywhere]">
                        {i + 1}. {view.params.map((name, j) => (view.params.length > 1 ? `${name} = ${json(args?.[j])}` : json(args?.[j]))).join(', ')} →
                      </Label>
                      <Input
                        id={`answer-${i}`}
                        autoFocus={i === 0 && latest === 'hand'} // the button that opened them is gone
                        value={answers[i]}
                        onChange={(event) => writeAnswer(i, event.target.value)}
                        spellCheck={false}
                        autoCapitalize="off"
                        autoCorrect="off"
                        autoComplete="off"
                        className="mt-2 h-11 bg-dark-950 font-mono"
                      />
                    </div>
                  ))}
                  <Button
                    type="button"
                    className={`mt-4 ${primaryClass} ${offClass}`}
                    {...press(checksLeft === 0 || rechecked, checkAnswers)}
                  >
                    {busy === 'hand'
                      ? t.checking
                      : checksLeft === 0
                        ? t.noChecks
                        : rechecked
                          ? t.recheck
                          : t.check(checksLeft)}
                  </Button>
                </>
              ) : (
                <>
                  <p className="mt-2 text-sm text-muted-foreground">{t.beforeInputs}</p>
                  <Button type="button" variant={view.moves ? undefined : 'outline'} className={`mt-3 ${view.moves ? primaryClass : wrapClass} ${offClass}`} {...press(false, () => act('hand', {}))}>
                    {busy === 'hand' ? t.opening : t.showInputs}
                  </Button>
                </>
              )}
              <div aria-live="polite">
                {alert('hand')}
                {view.checks.map((right, i) => (
                  <p key={i} className="mt-3 text-sm">
                    {t.checked(i + 1, right)}
                  </p>
                ))}
                {view.checks.length > 0 && (
                  <p className="mt-1 text-sm">
                    <Rich text={checksLeft > 0 ? t.notYet : t.checksUsed(view.maxChecks)} />
                  </p>
                )}
              </div>
              {notice}
            </>
          )}
          <h2 className={`${headingClass} ${showByHand ? '' : 'lg:mt-0'}`}>{view.moves || offerByHand ? t.promptTitle : t.promptNext}</h2>
          {view.moves === 0 && !offerByHand && <p className="mt-2 text-muted-foreground">{t.promptIntro}</p>}
          {view.turns.map((turn, i) => (
            <div key={i} className="mt-4 text-sm">
              <p className="whitespace-pre-wrap break-words rounded-md bg-white/5 p-3">
                <span className="font-semibold">{t.you}</span> {turn.prompt}
              </p>
              <p className="mt-1 whitespace-pre-wrap break-words p-3">
                <span className="font-semibold">{t.ai}</span> {turn.reply || t.hereIsTheCode}
              </p>
            </div>
          ))}
          <div ref={verdict} className={view.code ? `mt-4 scroll-my-4 rounded-md border p-4 ${ready ? 'border-brand-primary' : 'border-white/10'}` : ''}>
            <div aria-live="polite">
              {view.code && (
                <p className="font-semibold">
                  {latest === 'prompt' && `${t.answered} `}
                  {loadError ? t.itsCodeDoesNotRun(loadError) : t.itsCodePasses(visible.length - failing.length, visible.length)}
                </p>
              )}
              {latest === 'prompt' && !view.code && <p className="font-semibold">{t.answeredWithoutCode}</p>}
              {failing.length > 0 && <p className="mt-1 text-sm">{t.failing(failing.join(', '))}</p>}
            </div>
            {view.code && !view.accepted && !(view.done && view.run?.loadError) && (
              <Button type="button" className={`mt-3 ${primaryClass} ${offClass}`} {...press(resubmit, () => act('submit', {}))}>
                {busy === 'submit' ? t.checking : resubmit ? t.submitted : t.submit(view.hidden)}
              </Button>
            )}
            <div aria-live="polite">
              {alert('submit')}
              {view.submissions.map((s, i) => (
                <p key={i} className="mt-3 text-sm">
                  {t.submission(i + 1, s.prompt)} {s.passed === s.total ? <strong>{t.accepted}</strong> : t.hiddenPass(s.passed, s.total)}
                </p>
              ))}
              {wrong > 0 && !view.done && (
                <p className="mt-1 text-sm">
                  <Rich text={t.missing} />
                </p>
              )}
            </div>
          </div>
          {(view.done || view.byHand) && (
            <div className="mt-6 rounded-md border border-brand-primary/50 p-4">
              <h2 ref={result} tabIndex={-1} className="font-display text-xl font-semibold">
                {view.accepted
                  ? t.acceptedIn(view.moves)
                  : view.byHand
                    ? t.byHandIn(view.byHand.moves)
                    : `${t.outOfPrompts} ${view.submissions.length ? t.best(best, view.hidden) : !view.code || loadError ? t.noCodeRuns : t.submitToSee}`}
              </h2>
              {view.accepted && <p className="mt-1 text-sm text-muted-foreground">{breakdown(view, lang)}</p>}
              {view.byHand && (
                <p className="mt-1">
                  {t.predicted} {view.done ? t.youAreOut : off ? t.forAcceptedLater : t.forAccepted}
                </p>
              )}
              {beat && <p className="mt-3 font-semibold">{duel(view, beat, beatByHand, lang)}</p>}
              {!view.byHand && <p className="mt-3">{againstAi(view, lang)}</p>}
              <p className="mt-1 text-sm text-muted-foreground">{t.lazy(view.lazy.passed, view.hidden)}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {solved && beat && (
                  <Button type="button" className={primaryClass} onClick={() => share(shareText(view, beat, beatByHand, lang))}>
                    {t.answerChallenger}
                  </Button>
                )}
                <Button
                  type="button"
                  variant={solved && !beat ? undefined : 'outline'}
                  className={solved && !beat ? primaryClass : 'h-11'}
                  onClick={() => share(shareText(view, undefined, undefined, lang))}
                >
                  {solved ? t.challenge : t.share}
                </Button>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{t.sharePrivate}</p>
              <p role="status" className="mt-2 select-text whitespace-pre-wrap text-sm [overflow-wrap:anywhere]">
                {copied}
              </p>
              {next && <p className="mt-4 text-sm">{STRINGS[lang].next(next)}</p>}
              <p className="mt-4 text-sm">
                <Rich text={t.allResults(inLang('/lvc/problems', lang), `${LVC_URL}${lang === 'en' ? '/' : inLang('/lvc', lang)}#challenge`)} />
              </p>
            </div>
          )}
          {!view.done && (
            <>
              <Label htmlFor="prompt" className="mt-6 block">
                {t.promptLabel(view.prompts + 1, view.maxPrompts)}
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
                {t.characters(prompt.length, MAX_PROMPT_CHARS)}
                {tooLong && `: ${t.shorten}`}
              </p>
              <Button
                type="button"
                variant={view.moves ? undefined : 'outline'} // before the first move only the run button stands out
                className={`mt-3 ${view.moves ? primaryClass : wrapClass} ${offClass}`}
                {...press(!prompt.trim() || tooLong || off, async () => (await act('prompt', { prompt })) && box.current?.value === prompt && write(''))}
              >
                {busy === 'prompt' ? t.writing : off ? t.aiBackButton : t.send}
              </Button>
              <div aria-live="polite">
                {busy === 'prompt' && <p className="mt-2 text-sm text-muted-foreground">{t.wait}</p>}
                {alert('prompt')}
                {!showByHand && alert('hand')}
                {offerByHand && <p className="mt-2 text-sm"><Rich text={t.canSolveByHand} /></p>}
              </div>
              {!off && notice}
            </>
          )}
          {view.moves > 0 && (
            <p className="mt-3 text-sm text-muted-foreground">
              {!view.done && `${t.noPersonal} `}
              <Rich text={t.terms} className="underline" />
            </p>
          )}

          <h2 className={headingClass}>{t.codeTitle}</h2>
          {view.code ? (
            <pre tabIndex={0} role="region" aria-label={t.codeTitle} className={preClass}>
              {view.code}
            </pre>
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">{t.noCode}</p>
          )}
        </section>
      </div>
    </>
  );
}

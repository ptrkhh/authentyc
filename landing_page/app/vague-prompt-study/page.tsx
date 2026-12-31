import { LVC_URL } from '@/lib/constants';
import { practiceMetadata } from '@/lib/lvc/metadata';
import { CountView } from '@/lib/views';

export const dynamic = 'force-dynamic';

const title = 'Vague prompts: does a stronger AI model help?';

export const metadata = practiceMetadata(
  title,
  'We gave four Claude models 26 small coding tasks with rules left out. Told to guess, they passed 35 to 45% of our hidden tests. Allowed to try things out first: 71 to 100%.',
  '/vague-prompt-study',
);

// Every number on this page comes from ops/lvc/vague/RESULTS.md.
const MODELS = ['Haiku 5.5', 'Sonnet 5.6', 'Opus 5.6', 'Fable 5.2'];
const SHARES = [
  { told: 'Nothing says that rules are missing', passed: [26, 30, 31, 29] },
  { told: 'The text says that rules are missing', passed: [30, 34, 35, 33] },
  { told: 'Also told to guess the missing rules', passed: [35, 42, 45, 37] },
  { told: 'May try the old system first', passed: [71, 99, 100, 99], tried: true },
];

const NOTICED = [
  [
    'On average, the cheapest model with a few tries beat the others without.',
    'But on 4 of the 26 tasks, Opus did better by guessing than Haiku by trying.',
  ],
  [
    'Guessing works where there is a usual answer.',
    'Told to guess, the models got about two thirds of the rules right where most systems do the same thing. By our count, that is only 15 of 76. They mostly missed the others.',
  ],
  [
    'Two of the four asked.',
    'When the text said that the old system could be run, but the model had no way to run it, Sonnet and Opus nearly always asked us to run inputs before they wrote code (151 of 156 times). Haiku and Fable never did: they wrote code at once, and usually said that something was unclear. Told that nobody could run it, no model asked. So this depends on the wording.',
  ],
  [
    'Trying only helps if you do it.',
    'Haiku made no run in 11 of 52 games, although told that rules were missing. In 10 of those it failed hidden tests.',
  ],
  [
    '“It fits everything I tested” can still be wrong.',
    'Of Haiku’s 39 programs that matched every answer it had seen, 19 still failed hidden tests. For the other three models together, it was 3 of 156.',
  ],
];

const LIMITS = [
  [
    'The gap is partly built in.',
    'Two thirds of the rules were never guessed by any model. We kept only tasks where a small AI passed under half of the tests from the description alone, and that Sonnet, one of these four models, had solved by trying. So 22% and 100% say little about everyday work.',
  ],
  ['It suits us.', 'We wrote these tasks for our own game about finding hidden rules.'],
  ['The tasks are small puzzles', 'in JavaScript, with playful rules. Real gaps may be easier to guess, or harder to find.'],
  ['The old system answered at once, for free.', 'Often you have to ask a person. We did not measure that.'],
  [
    'Trying also meant more thinking.',
    'The models wrote about 3 to 7 times as much, thinking included. We don’t know how much that alone helped.',
  ],
  ['We tested only Claude models, on one day.', 'Claude also helped to write the tasks.'],
  ['We can’t rank the three stronger models.', 'With tries, all came close to 100%.'],
  ['It says nothing about people.'],
];

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default function VaguePromptStudy({ searchParams }: Props) {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-16">
      <CountView path="/vague-prompt-study" searchParams={searchParams} />
      <p className="mb-8 text-sm text-muted-foreground">
        <a href={LVC_URL} className="font-semibold text-brand-primary underline underline-offset-4">
          LeetVibeCode
        </a>
      </p>
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      <p className="mt-4 text-lg">
        We left rules out of 26 task descriptions. A stronger AI model helped a little. Trying things out helped a lot.
      </p>
      <p className="mt-4 text-muted-foreground">
        Told to guess the missing rules, the cheapest of four AI models passed 35% of our hidden tests, and the best passed 45%.
        When the cheapest could first try out the system it had to copy, it passed 71%. The others passed 99 to 100%.
      </p>
      <p className="mt-4 text-muted-foreground">
        We gave four Claude models 26 small programming tasks: write a function that behaves like an “old system”. The
        description leaves out two to five rules, some of them exceptions to what it does say. Hidden tests check if the code
        behaves like the real thing.
      </p>

      <h2 className="mt-12 font-display text-2xl font-semibold">Share of hidden tests passed</h2>
      {/* Screen readers skip the bars: the table below has the same numbers. */}
      <div aria-hidden="true" className="mt-4 space-y-5">
        {SHARES.map(({ told, passed, tried }) => (
          <div key={told}>
            <p className="font-semibold">{told}</p>
            {passed.map((share, i) => (
              <div key={MODELS[i]} className="mt-1 flex items-center gap-3 text-sm">
                <span className="w-20 shrink-0 text-muted-foreground">{MODELS[i]}</span>
                <span className="h-3 grow bg-white/5">
                  <span className={`block h-full rounded-r ${tried ? 'bg-brand-primary' : 'bg-zinc-500'}`} style={{ width: `${share}%` }} />
                </span>
                <span className="w-10 shrink-0 text-right tabular-nums">{share}%</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <table className="mt-8 w-full text-sm">
        <caption className="pb-2 text-left text-muted-foreground">The same numbers as a table: share of hidden tests passed</caption>
        <thead>
          <tr className="border-y border-white/10 align-bottom">
            <td />
            {MODELS.map((model) => (
              <th key={model} scope="col" className="py-2 pl-2 text-right font-semibold sm:pl-4">
                {model}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SHARES.map(({ told, passed }) => (
            <tr key={told} className="border-b border-white/10">
              <th scope="row" className="py-2 text-left font-normal text-muted-foreground">
                {told}
              </th>
              {passed.map((share, i) => (
                <td key={MODELS[i]} className="py-2 pl-2 text-right tabular-nums sm:pl-4">
                  {share}%
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-4 text-muted-foreground">
        Code that does only what the description says would pass 22%. By “stronger” we mean more expensive: Haiku costs the
        least, Fable the most.
      </p>

      <h2 className="mt-12 font-display text-2xl font-semibold">What we noticed</h2>
      {NOTICED.map(([point, more]) => (
        <p key={point} className="mt-4 text-muted-foreground">
          <strong className="text-foreground">{point}</strong> {more}
        </p>
      ))}

      <h2 className="mt-12 font-display text-2xl font-semibold">How we measured</h2>
      <p className="mt-4 text-muted-foreground">
        Every model got every task three times in each of the first three conditions and twice in the last: 1,144 games on
        30 December 2026. Each game was a new conversation in Claude Code, without tools or files, at high effort. In the last
        condition the model could send 6 to 18 inputs, one at a time, and saw each answer. Then it handed in its code once. No
        model heard about the hidden tests.
      </p>
      <p className="mt-4 text-muted-foreground">
        If a model asked instead of writing code, we answered once: “I cannot run it for you. Write the code now.” We scored
        what came next. The tests of three tasks changed while we measured, so we scored all code again on one fixed version. A
        second program got the same results.
      </p>
      <p className="mt-4 text-muted-foreground">
        If we draw the 26 tasks again at random, the gain from trying over guessing stays between 26 and 48 points for Haiku and
        between 46 and 70 for the others, 95 times out of 100. That covers only tasks like these.
      </p>

      <h2 className="mt-12 font-display text-2xl font-semibold">What this doesn’t show</h2>
      <ul className="mt-4 list-disc space-y-3 pl-5 text-muted-foreground">
        {LIMITS.map(([limit, more]) => (
          <li key={limit}>
            <strong className="text-foreground">{limit}</strong> {more}
          </li>
        ))}
      </ul>

      <p className="mt-12 text-lg">
        Our modest reading: if a description may be incomplete, a stronger model doesn’t replace a way to check. Give the model
        something to try.
      </p>
      <p className="mt-4 text-muted-foreground">
        This is our own test. We are not affiliated with Anthropic, and Anthropic has not reviewed or endorsed it. We used AI to
        run this and to write this page.
      </p>
      <p className="mt-4">
        Want to look for hidden rules yourself?{' '}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Back and Forward would show an old game */}
        <a href="/lvc/problems/hotel-elevator" className="font-semibold text-brand-primary underline underline-offset-4">
          Play The Hotel Elevator
        </a>
        , free, no sign-up.
      </p>
    </main>
  );
}

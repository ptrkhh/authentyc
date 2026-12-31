import Link from 'next/link';
import { LVC_URL } from '@/lib/constants';
import { practiceMetadata } from '@/lib/lvc/metadata';
import { CountView } from '@/lib/views';

export const dynamic = 'force-dynamic';

// Exact quotes and dead ends: ops/content/practice-coding-with-ai.md. Check every place again before changing the date.
const CHECKED = '30 December 2026';
const title = 'Where can you practise coding with AI?';

export const metadata = practiceMetadata(
  title,
  `Free and paid places to practise coding with an AI assistant, compared on ${CHECKED}: what you do, whose AI you use, free limits, sign-up and feedback.`,
  '/practice-coding-with-ai',
);

const PICKS = [
  ['Free interview-style tasks in real code', 'Interview Cake, then Arclab'],
  ['Practice in clear instructions, with your own API key', 'PromptCode'],
  ['A quick game with no account and no key', 'LeetVibeCode (ours)'],
  ['A pretend client to work with, no sign-up at first', 'AlgoCademy'],
  ['A course with guided practice', 'Hello Interview'],
  ['Your normal working tools', 'Your own project and GitHub Copilot Free'],
];

type Place = { name: string; url: string; note?: string; tasks: string; cost: string; feedback?: string; skip?: string };

const INTERVIEW: Place[] = [
  {
    name: 'Interview Cake',
    url: 'https://www.interviewcake.com/ai-coding-interview-practice',
    note: 'beta',
    tasks: '10 Python tasks in existing or new code: fix bugs, add features, review a change. 30 to 90 minutes each.',
    cost: 'Claude Sonnet is built in, free with a login during the beta, up to 30 questions a day. Or download the code and use your own AI.',
    feedback: 'Tests, and comments on how you worked.',
    skip: 'you don’t use Python.',
  },
  {
    name: 'Arclab',
    url: 'https://arclab.app/',
    tasks: 'Tickets in TypeScript and Python codebases, with hidden tests.',
    cost: 'An assistant is built in, 50 prompts a session. Free: two sessions without an account, the rest with a Google sign-in.',
    feedback: 'An AI grader scores the whole session.',
    skip: 'you don’t have a laptop or desktop with Chrome or Edge.',
  },
  {
    name: 'Hello Interview',
    url: 'https://www.hellointerview.com/practice/ai-coding',
    tasks: '13 guided tasks in the browser, and 8 open tasks in your own editor.',
    cost: 'An assistant is built in for the guided tasks; open ones use your own tools. You must sign in, and we could not see how much is free.',
  },
  {
    name: 'NeetCode AI Coding',
    url: 'https://neetcode.io/practice/ai-coding',
    note: 'beta',
    tasks: '17 tasks: fix bugs, add a feature, speed up an existing project.',
    cost: 'The assistant, NeetBot, is listed as a feature of the paid Pro plan. We could not test what a free account gets.',
    skip: 'you want an assistant that is surely free.',
  },
  {
    name: 'NRML',
    url: 'https://nrml.dev/pricing',
    tasks: 'Debugging and reliability tasks in code repositories.',
    cost: 'A free account gets one interview a week, one graded assessment in total, and a monthly AI allowance whose size we did not find.',
    skip: 'you want many graded tries for free.',
  },
  {
    name: 'gitGood',
    url: 'https://gitgood.dev/ai-practice',
    tasks: 'Coding problems with an assistant. The free ones we saw are small, such as Two Sum.',
    cost: 'A free account gets 20 assistant messages and 2 scorecards a day.',
    feedback: 'Tests and an AI scorecard.',
    skip: 'you want to practise in a large codebase.',
  },
  {
    name: 'Hunicode',
    url: 'https://hunicode.ai/',
    note: 'alpha',
    tasks: 'Tasks in codebases, scored while you work.',
    cost: 'Free during the alpha, 10 sessions a day. We did not check whether you need an account.',
  },
];

const OTHER: Place[] = [
  {
    name: 'PromptCode',
    url: 'https://nakulpatel0306.github.io/promptcode/',
    tasks: '25 problems: describe a function in words, find planted bugs, fix code, change several files, plan a system.',
    cost: 'Your own Anthropic or OpenAI API key, so you pay that company. No account.',
    feedback: 'Hidden tests, and an AI review of your prompts if you want it.',
    skip: 'you have no API key.',
  },
  {
    name: 'AlgoCademy',
    url: 'https://algocademy.com/ai-coding-practice/',
    tasks: 'Ask a pretend client what they need, direct an AI teammate, and catch its mistakes.',
    cost: 'The first task needs no sign-up and comes with 25 AI replies. More tasks are paid.',
    feedback: 'Scores after each task.',
    skip: 'you want many free tasks.',
  },
  {
    name: 'LeetVibeCode',
    url: `${LVC_URL}/lvc/problems`,
    note: 'ours',
    tasks: 'Run an old system with secret rules, work the rules out, then tell an AI what to build. You can’t type code. A new problem every day from 4 January 2027.',
    cost: 'We pay. Everyone gets the same small model, with no sign-up and up to 10 prompts a problem. All players share a daily allowance, so it can run out until 00:00 UTC.',
    feedback: 'How many hidden tests pass, and how many moves you needed. No comments on how you worked.',
    skip: 'you are preparing for an interview in a real codebase. 18 or over, and not available in the EU, the EEA, the UK, Cuba, Iran or North Korea.',
  },
  {
    name: 'Your own project with GitHub Copilot Free',
    url: 'https://docs.github.com/en/copilot/get-started/plans',
    tasks: 'Go back to the commit before a bug fix in an open-source project, fix the bug yourself with AI, then compare.',
    cost: 'Limited free use with a GitHub account.',
    feedback: 'None: nobody grades you.',
  },
];

const link = 'underline underline-offset-4 hover:text-foreground';

function Places({ places }: { places: Place[] }) {
  return (
    <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
      {places.map((p) => (
        <li key={p.name} className="py-5">
          <h3 className="font-semibold">
            <a href={p.url} className={link}>
              {p.name}
            </a>
            {p.note && <span className="font-normal text-muted-foreground"> ({p.note})</span>}
          </h3>
          <dl className="mt-2 space-y-1 text-muted-foreground">
            {[
              ['You do', p.tasks],
              ['AI and cost', p.cost],
              ['Feedback', p.feedback],
              ['Skip it if', p.skip],
            ].map(
              ([label, text]) =>
                text && (
                  <div key={label}>
                    <dt className="inline font-medium text-foreground">{label}: </dt>
                    <dd className="inline">{text}</dd>
                  </div>
                ),
            )}
          </dl>
        </li>
      ))}
    </ul>
  );
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function PracticeCodingWithAi({ searchParams }: Props) {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-16">
      <CountView path="/practice-coding-with-ai" searchParams={searchParams} />
      <p className="mb-8 text-sm text-muted-foreground">
        <a href={LVC_URL} className="font-semibold text-brand-primary underline underline-offset-4">
          LeetVibeCode
        </a>
      </p>
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      <p className="mt-4 text-lg">
        For free interview-style practice in real code, start with Interview Cake or Arclab. We make one of the places on this
        page, LeetVibeCode, and it is a puzzle game, not interview preparation. Checked on {CHECKED}.
      </p>

      <h2 className="mt-12 font-display text-2xl font-semibold">Short answer</h2>
      <dl className="mt-4 divide-y divide-white/10 border-y border-white/10">
        {PICKS.map(([want, use]) => (
          <div key={want} className="py-3 sm:flex sm:gap-6">
            <dt className="text-muted-foreground sm:w-1/2">{want}</dt>
            <dd className="font-semibold sm:w-1/2">{use}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-12 font-display text-2xl font-semibold">Interview-style practice</h2>
      <Places places={INTERVIEW} />

      <h2 className="mt-12 font-display text-2xl font-semibold">Other ways to practise</h2>
      <Places places={OTHER} />

      <h2 className="mt-12 font-display text-2xl font-semibold">Often suggested, but check first</h2>
      <ul className="mt-4 list-disc space-y-3 pl-5 text-muted-foreground">
        <li>
          <a href="https://app.coderpad.io/sandbox" className={link}>
            CoderPad’s sandbox
          </a>{' '}
          is a free version of an editor that many interviews use. Its AI chat was off when we opened it.
        </li>
        <li>
          <a href="https://help.hackerrank.com/articles/8988753946-introduction-to-mock-interview" className={link}>
            HackerRank’s mock interviews
          </a>
          : one coding interview and one technical screen are free, once each.
        </li>
        <li>
          LeetCode announced Project Problems, practice with an AI agent, in November 2026. Its site refused our reader, so we
          only know it from{' '}
          <a href="https://vibecoding.app/blog/leetcode-project-problems" className={link}>
            this review
          </a>
          .
        </li>
        <li>
          <a href="https://exercism.org/" className={link}>
            Exercism
          </a>{' '}
          and{' '}
          <a href="https://www.freecodecamp.org/learn" className={link}>
            freeCodeCamp
          </a>{' '}
          are free places to practise coding. We saw no AI assistant on their front pages.
        </li>
      </ul>

      <p className="mt-12">
        Going to an interview? See{' '}
        <Link href="/ai-coding-interviews" className={link}>
          which companies let you use AI in a coding interview
        </Link>
        . Wondering how much the AI model matters? See{' '}
        <Link href="/vague-prompt-study" className={link}>
          our test with vague descriptions
        </Link>
        .
      </p>

      <h2 className="mt-12 font-display text-2xl font-semibold">How we checked</h2>
      <p className="mt-4 text-muted-foreground">
        We opened each site’s public pages on {CHECKED}. We signed up nowhere, so we tested nothing behind a login and don’t
        judge the quality of the tasks. Limits change often. We used AI to research and write this page. Nobody paid to be on
        it. Found a mistake? Send a link to{' '}
        <a href="mailto:hello@authentyc.ai" className={link}>
          hello@authentyc.ai
        </a>
        .
      </p>
    </main>
  );
}

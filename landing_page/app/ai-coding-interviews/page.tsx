import Link from 'next/link';
import { LVC_URL } from '@/lib/constants';
import { practiceMetadata } from '@/lib/lvc/metadata';
import { CountView } from '@/lib/views';

export const dynamic = 'force-dynamic';

// Sources, exact quotes and conflicts: ops/content/ai-coding-interviews.md. Check every row again before changing the date.
const CHECKED = '28 December 2026';
const title = 'Which companies let you use AI in a coding interview?';

export const metadata = practiceMetadata(
  title,
  `A sourced list, checked ${CHECKED}: Google, Meta, Amazon, Canva, Coinbase, DoorDash, Anthropic and more. What the AI rounds test, and free ways to practise.`,
  '/ai-coding-interviews',
);

type Row = { company: string; rule: string; quote: string; source: string; url: string };

const ALLOWED: Row[] = [
  {
    company: 'Amazon (technical assessments)',
    rule: 'The new assessments for software engineers come with an AI assistant. For interviews, see below.',
    quote: 'This new experience allows candidates to work with an interactive AI assistant on a real coding platform',
    source: 'Amazon’s news site, January 2026',
    url: 'https://www.aboutamazon.com/news/workplace/artificial-intelligence-resume-jobs-hiring-amazon',
  },
  {
    company: 'Canva',
    rule: 'Expected in technical interviews for backend, machine learning and frontend engineers, with your own tools. For backend and frontend, an “AI-Assisted Coding” round replaces the computer science screen.',
    quote: 'we now expect Backend, Machine Learning and Frontend engineering candidates to use AI tools like Copilot, Cursor, and Claude during our technical interviews.',
    source: 'Canva’s engineering blog, June 2025',
    url: 'https://www.canva.dev/blog/engineering/yes-you-can-use-ai-in-our-interviews/',
  },
  {
    company: 'Coinbase',
    rule: 'Part of every stage of the engineering interviews since March 2026.',
    quote: 'In March 2026, we rolled out AI signals at every stage of the engineering interview loop',
    source: 'Coinbase’s blog, July 2026',
    url: 'https://www.coinbase.com/en-gb/blog/interviewing-engineers-in-the-ai-era-lessons-from-a-year-of-rebuilding',
  },
  {
    company: 'DoorDash',
    rule: 'A working session in your own editor with an AI assistant. You are expected to arrive with it set up.',
    quote: 'We are replacing traditional coding rounds with a 60-minute, AI-assisted engineering working session.',
    source: 'DoorDash’s blog, March 2026',
    url: 'https://careersatdoordash.com/blog/doordash-is-rebuilding-its-engineering-interviews-around-ai/',
  },
  {
    company: 'Meta',
    rule: 'Many interviews, with the assistant built into CoderPad: you are expected to use it. Your own AI tools are not allowed, which may be why some lists say that Meta bans AI.',
    quote: 'many of Meta\'s interviews now include an AI assistant built into the interview environment. Candidates are expected to use this AI assistant as part of the interview.',
    source: 'Meta’s hiring page (questions at the end), no date',
    url: 'https://www.metacareers.com/hiring-process/',
  },
  {
    company: 'Google (pilot)',
    rule: 'Announced for the second half of 2026: the code comprehension round for junior and mid-level software roles in selected US teams, with Gemini. We could not confirm that it has started.',
    quote: 'Beginning in the second half of this year, Google plans to allow candidates to use an AI assistant during its code comprehension interview.',
    source: 'Entrepreneur, May 2026',
    url: 'https://www.entrepreneur.com/business-news/google-is-testing-a-new-rule-transform-job-interviews',
  },
  {
    company: 'Shopify',
    rule: 'Remote technical interviews, with the tools you like, according to its head of engineering.',
    quote: 'You let them use whatever they want.',
    source: 'The Pragmatic Engineer, July 2025',
    url: 'https://newsletter.pragmaticengineer.com/p/how-ai-is-changing-software-engineering',
  },
  {
    company: 'Sierra',
    rule: 'A two-hour build session replaced the coding and algorithms interviews.',
    quote: 'the candidate brings the idea to life over 2 hours, using the AI tooling and frameworks of their choice.',
    source: 'Sierra’s blog, April 2026',
    url: 'https://sierra.ai/blog/the-ai-native-interview',
  },
  {
    company: 'GitLab',
    rule: 'Technical assessments, if you say what you used.',
    quote: 'transparent use of AI is welcome, with the expectation that you can explain your prompts and technical decisions',
    source: 'GitLab’s jobs page, no date',
    url: 'https://about.gitlab.com/jobs/ai-interview-process/',
  },
  {
    company: 'Datadog',
    rule: 'Certain roles only, and you are told in advance. In other live coding interviews: no AI unless they say so.',
    quote: 'In these interviews, you may be explicitly allowed (and expected) to use AI tools as part of your workflow.',
    source: 'Datadog’s careers page, May 2026',
    url: 'https://careers.datadoghq.com/candidate-experience/interviewing-at-datadog-ai-guidelines/',
  },
];

const NOT_ALLOWED: Row[] = [
  {
    company: 'Amazon (interviews)',
    rule: 'Not unless they explicitly permit it. This is an internal guideline reported by the press in 2025. We found no newer rule for interviews.',
    quote: 'please do not use GenAI tools during your interview unless explicitly permitted',
    source: 'ITPro, March 2025',
    url: 'https://www.itpro.com/business/careers-and-training/amazon-bans-ai-tools-during-job-interviews',
  },
  {
    company: 'Anthropic',
    rule: 'Not in live interviews or take-home tasks, unless they say otherwise. Fine for preparing.',
    quote: 'no AI assistance unless we indicate otherwise.',
    source: 'Anthropic’s candidate guide, July 2025',
    url: 'https://www.anthropic.com/candidate-ai-guidance',
  },
  {
    company: 'Google (outside the pilot)',
    rule: 'Not in virtual interviews.',
    quote: 'Using AI during the interview will result in disqualification from the hiring process.',
    source: 'Google’s candidate guide (PDF), 2025',
    url: 'https://services.google.com/fh/files/misc/general_virtual_interviews_candidate_resource.pdf',
  },
  {
    company: 'LinkedIn',
    rule: 'Not in live interviews, unless the recruiting team says in advance that AI is part of the format.',
    quote: 'Please do not use AI during live interviews unless the recruiting team has explicitly shared in advance that AI is part of the interview format for that role.',
    source: 'LinkedIn’s careers page, no date',
    url: 'https://careers.linkedin.com/Howwehire/ai-usage',
  },
  {
    company: 'Robinhood',
    rule: 'Not in live interviews or assessments, unless they say otherwise.',
    quote: 'We ask that you not use AI tools during live interviews or assessments unless we say otherwise.',
    source: 'Robinhood’s careers blog, June 2026',
    url: 'https://robinhood.com/us/en/careers/blog/everything-you-need-to-know-about-interviewing-at-robinhood/',
  },
  {
    company: 'Snowflake',
    rule: 'Not in any coding interview or take-home task.',
    quote: 'Currently, Snowflake requires all candidates to conduct coding interviews without the use of any coding or AI assistants.',
    source: 'Snowflake’s careers page, no date',
    url: 'https://careers.snowflake.com/us/en/blogarticle/ai-cheat-sheet-how-and-when-to-use-ai-in-your-snowflake-interview',
  },
];

const TESTED = [
  ['Reading code you didn’t write', 'Google’s pilot is a code comprehension round. Coinbase had candidates debug and review code in a realistic codebase.'],
  ['Checking what the AI wrote', 'Canva asks: “Can they identify and fix issues in AI-generated code?” Google’s internal guide, as reported, names “prompt engineering, output validation, and debugging skills”.'],
  ['Handling a vague problem', 'Canva asks: “How well do they break down complex, ambiguous requirements?” At Sierra you plan a product and then build it.'],
  ['Explaining your decisions', 'Datadog wants you to explain your approach, “including how and why you used AI in your process”.'],
];

const link = 'underline underline-offset-4 hover:text-foreground';

function Companies({ rows }: { rows: Row[] }) {
  return (
    <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
      {rows.map((r) => (
        <li key={r.company} className="py-5">
          <h3 className="font-semibold">{r.company}</h3>
          <p className="mt-1 text-muted-foreground">{r.rule}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            <q>{r.quote}</q>{' '}
            <a href={r.url} className={link}>
              {r.source}
            </a>
          </p>
        </li>
      ))}
    </ul>
  );
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AiCodingInterviews({ searchParams }: Props) {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-16">
      <CountView path="/ai-coding-interviews" searchParams={searchParams} />
      <p className="mb-8 text-sm text-muted-foreground">
        <a href={LVC_URL} className="font-semibold text-brand-primary underline underline-offset-4">
          LeetVibeCode
        </a>
      </p>
      <h1 className="font-display text-3xl font-bold">{title}</h1>
      <p className="mt-4 text-lg">
        Canva, Coinbase, DoorDash, Meta, Shopify, Sierra and GitLab allow or expect AI in at least some technical interviews.
        Datadog does for certain roles, Google has announced a small pilot, and Amazon’s technical assessments come with an AI
        assistant. Anthropic, LinkedIn, Robinhood and Snowflake tell candidates not to use it in live interviews, most of them
        unless they say otherwise.
      </p>
      <p className="mt-4 text-muted-foreground">
        Rules differ by role, team and round, and they change. We checked every source on {CHECKED}. Always ask your recruiter
        about your own round.
      </p>
      <p className="mt-4">
        Want to practise briefing an AI on a vague problem?{' '}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Back and Forward would show an old game */}
        <a href="/lvc/problems/hotel-elevator" className="font-semibold text-brand-primary underline underline-offset-4">
          Play The Hotel Elevator
        </a>
        , free, no sign-up.
      </p>

      <h2 className="mt-12 font-display text-2xl font-semibold">AI allowed or expected, at least in some rounds</h2>
      <Companies rows={ALLOWED} />

      <h2 className="mt-12 font-display text-2xl font-semibold">No AI in live interviews</h2>
      <Companies rows={NOT_ALLOWED} />

      <h2 className="mt-12 font-display text-2xl font-semibold">What the AI rounds test</h2>
      <dl className="mt-4 space-y-4">
        {TESTED.map(([what, how]) => (
          <div key={what}>
            <dt className="font-semibold">{what}</dt>
            <dd className="mt-1 text-muted-foreground">{how}</dd>
          </div>
        ))}
      </dl>

      <h2 className="mt-12 font-display text-2xl font-semibold">How to practise for free</h2>
      <ul className="mt-4 list-disc space-y-3 pl-5 text-muted-foreground">
        <li>
          <strong className="text-foreground">Fix an old bug in an open-source project.</strong> Pick a project you have never
          read, go back to the commit before a bug fix, and find the bug with an AI assistant while you explain your steps out
          loud. Then compare your fix with the real one.
        </li>
        <li>
          <a href="https://docs.github.com/en/copilot/get-started/plans" className={link}>
            GitHub Copilot Free
          </a>{' '}
          is an AI assistant you can use for that, with limited use.
        </li>
        <li>
          <a href="https://app.coderpad.io/sandbox" className={link}>
            CoderPad’s sandbox
          </a>{' '}
          is free. Meta interviews in CoderPad, so it helps to know the editor. The sandbox’s AI chat was off when we opened it.
        </li>
        <li>
          <a href="https://exercism.org/" className={link}>
            Exercism
          </a>{' '}
          has free exercises for the rounds without AI.
        </li>
        <li>
          <Link href="/lvc/problems" className={link}>
            LeetVibeCode
          </Link>{' '}
          is ours. You get an old system with rules that nobody wrote down. You try inputs to work them out, then explain them
          to an AI that writes the code, and hidden tests check the result. It is practice in handling a vague problem and
          briefing an AI. It is not practice in writing code or working in a large codebase, no company uses it as its
          interview, and we have no evidence that it improves interview results. Free, no sign-up, 18 or over, not available
          in the EU, the EEA or the UK.
        </li>
      </ul>
      <p className="mt-4 text-muted-foreground">
        More, with their free limits:{' '}
        <Link href="/practice-coding-with-ai" className={link}>
          where you can practise coding with AI
        </Link>
        . And if the problem is vague, does a stronger model help?{' '}
        <Link href="/vague-prompt-study" className={link}>
          We tested four
        </Link>
        .
      </p>
      <Link href="/lvc/problems" className="mt-8 inline-flex h-11 items-center rounded-md bg-brand-primary px-6 font-semibold text-dark-950 hover:bg-brand-primary-hover">
        Try a practice problem
      </Link>

      <h2 className="mt-12 font-display text-2xl font-semibold">Questions for your recruiter</h2>
      <p className="mt-4 text-muted-foreground">
        May I use AI in this round? Which tool, and is it built in or my own? Do the other rounds have different rules? If AI
        is not allowed, don’t use it. If it is, be ready to say what you asked it and why you kept or rejected its answer.
      </p>

      <h2 className="mt-12 font-display text-2xl font-semibold">How we checked</h2>
      <p className="mt-4 text-muted-foreground">
        A company is on this page only if we read its own page, or a named writer who quotes it. We don’t use forums, prep
        sites or sellers of interview tools as evidence. We used AI to research and write this page, and matched every quote
        against its source. We make LeetVibeCode, one of the ways to practise listed here. Found a mistake or a newer rule?
        Send the source to{' '}
        <a href="mailto:hello@authentyc.ai" className={link}>
          hello@authentyc.ai
        </a>
        .
      </p>
      <p className="mt-4 text-muted-foreground">
        Corrected on 30 December 2026: we said that Meta allows AI for select roles only, with a sentence that is not on its
        page, and we had missed Amazon’s assessments.
      </p>
    </main>
  );
}

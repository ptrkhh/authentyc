import type { Metadata } from 'next';
import Link from 'next/link';
import { PageAnalytics } from '@/components/analytics/PageAnalytics';
import { Landing } from '@/components/landing/Landing';
import { COMPANY_INFO, HIRING_OPEN, LVC_URL } from '@/lib/constants';
import { EMPLOYER_COPY } from '@/lib/copy';

// Title and description come from the root layout.
export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

export default function Home() {
  if (HIRING_OPEN) return <Landing copy={EMPLOYER_COPY} />;
  return (
    <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-6 py-6">
      <PageAnalytics />
      <header className="font-display text-xl font-bold">{COMPANY_INFO.NAME}</header>
      <main id="main-content" className="flex-1 py-16">
        <h1 className="font-display text-4xl font-bold leading-tight sm:text-5xl">
          AI can write code. We test what developers add to it.
        </h1>
        <p className="mt-6 text-lg text-muted-foreground">
          Authentyc runs LeetVibeCode: free coding challenges you solve with any AI you like. Hidden tests score your
          code, and you see it next to what AI scores alone.
        </p>
        <a
          href={LVC_URL}
          className="mt-8 inline-flex h-11 items-center rounded-md bg-brand-primary px-6 font-semibold text-dark-950 hover:bg-brand-primary-hover"
        >
          Play on LeetVibeCode
        </a>
        <p className="mt-12 text-muted-foreground">
          Hiring through Authentyc is not open. We are not taking sign-ups from employers or job seekers, and we never
          ask anyone for fees, deposits or bank details.
        </p>
      </main>
      <footer className="flex flex-wrap justify-between gap-4 border-t border-white/10 py-6 text-sm text-muted-foreground">
        <p>
          © {COMPANY_INFO.YEAR} {COMPANY_INFO.NAME}
        </p>
        <nav className="flex gap-6">
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-foreground">
            Terms
          </Link>
          <a href={`mailto:${COMPANY_INFO.EMAIL}`} className="hover:text-foreground">
            Contact
          </a>
        </nav>
      </footer>
    </div>
  );
}

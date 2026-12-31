import Link from 'next/link';
import type { ReactNode } from 'react';
import { SignupForm } from '@/components/landing/SignupForm';
import { Machine } from '@/components/lvc/Machine';
import { COMPANY_INFO } from '@/lib/constants';
import type { Copy } from '@/lib/copy';
import { countryOptions } from '@/lib/countries';

const sectionClass = 'mx-auto max-w-6xl px-6 py-16';
const h2Class = 'font-display text-3xl font-semibold';

/**
 * The landing page for employers (English), for developers (English or Bahasa Indonesia) and for
 * LeetVibeCode, whose page opens with a game and has the sign-up lower down. `children` is a section after "How it works".
 */
export function Landing({ copy, children }: { copy: Copy; children?: ReactNode }) {
  // The legal pages hold both languages; #id jumps to the Indonesian half.
  const legalAnchor = copy.lang === 'id' ? '#id' : '';
  const signup = (
    <div className="rounded-xl border border-white/10 bg-dark-900 p-6 sm:p-8">
      <h2 className="font-display text-2xl font-semibold">{copy.form.heading}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{copy.form.body}</p>
      <SignupForm
        side={copy.side}
        site={copy.site}
        lang={copy.lang}
        form={copy.form}
        countries={countryOptions(copy.lang)}
        defaultCountry={copy.lang === 'id' ? 'ID' : ''}
      />
    </div>
  );

  return (
    <div lang={copy.lang} className="min-h-screen bg-dark-950">
      <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-6 py-6">
        <span className="font-display text-xl font-bold">{copy.brand ?? COMPANY_INFO.NAME}</span>
        <div className="flex flex-wrap justify-end gap-x-5 gap-y-1 text-sm">
          {copy.links.map((link) => {
            const Tag = link.lang ? 'a' : Link; // next/link would leave the page's language as it was
            return (
              <Tag
                key={link.href}
                href={link.href}
                hrefLang={link.lang}
                lang={link.lang}
                className="text-muted-foreground underline underline-offset-4 hover:text-foreground"
              >
                {link.label}
              </Tag>
            );
          })}
        </div>
      </header>

      <main id="main-content">
        <section className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 pb-16 pt-8 lg:grid-cols-[1.2fr_1fr] lg:pt-16">
          <div>
            {copy.site === 'lvc' && <Machine slug="game" className="float-right ml-4 h-24 sm:h-44" />}
            <p className="text-sm font-medium text-brand-primary">{copy.hero.eyebrow}</p>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">{copy.hero.title}</h1>
            <p className="mt-6 text-lg text-muted-foreground">{copy.hero.subtitle}</p>
            {copy.hero.cta && (
              <>
                {/* Not next/link: Back and Forward would show the game as it was when it first opened. */}
                <a
                  href={copy.hero.cta.href}
                  className="mt-8 inline-flex min-h-11 items-center rounded-md bg-brand-primary px-6 py-2 font-semibold text-dark-950 hover:bg-brand-primary-hover"
                >
                  {copy.hero.cta.label}
                </a>
                <p className="mt-3 text-sm text-muted-foreground">
                  {copy.hero.cta.note}{' '}
                  <Link href={copy.hero.cta.more.href} className="whitespace-nowrap underline underline-offset-4 hover:text-foreground">
                    {copy.hero.cta.more.label}
                  </Link>
                </p>
              </>
            )}
          </div>
          {copy.challenge ? (
            <div className="self-start rounded-xl border border-white/10 bg-dark-900 p-6 sm:p-8">
              <h2 className="font-display text-2xl font-semibold">{copy.challenge.beside.title}</h2>
              <p className="mt-4 text-muted-foreground">{copy.challenge.beside.body}</p>
            </div>
          ) : (
            signup
          )}
        </section>

        {copy.challenge && (
          <section id="challenge" className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 py-16 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <h2 className={h2Class}>{copy.challenge.title}</h2>
              <p className="mt-4 text-muted-foreground">{copy.challenge.body}</p>
            </div>
            {signup}
          </section>
        )}

        <section className={sectionClass}>
          <h2 className={h2Class}>{copy.steps.heading}</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-flow-col lg:auto-cols-fr lg:grid-cols-none">
            {copy.steps.items.map((step, i) => (
              <li key={step.title} className="rounded-xl border border-white/10 p-6">
                <span aria-hidden="true" className="font-display text-sm font-semibold text-brand-primary">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="mt-2 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-muted-foreground">{step.body}</p>
              </li>
            ))}
          </ol>
        </section>

        {children && <section className={sectionClass}>{children}</section>}

        <section className={sectionClass}>
          <h2 className={h2Class}>{copy.points.heading}</h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {copy.points.items.map((point) => (
              <li key={point.title} className="rounded-xl bg-dark-900 p-6">
                <h3 className="text-lg font-semibold">{point.title}</h3>
                <p className="mt-2 text-muted-foreground">{point.body}</p>
              </li>
            ))}
          </ul>
        </section>

        {copy.notice && (
          <section className={sectionClass}>
            <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-6">
              <h2 className="text-xl font-semibold text-amber-200">{copy.notice.title}</h2>
              <p className="mt-2">{copy.notice.body}</p>
            </div>
          </section>
        )}

        <section className={sectionClass}>
          <h2 className={h2Class}>{copy.faq.heading}</h2>
          <dl className="mt-8 grid gap-8 md:grid-cols-2">
            {copy.faq.items.map((item) => (
              <div key={item.title}>
                <dt className="text-lg font-semibold">{item.title}</dt>
                <dd className="mt-2 text-muted-foreground">{item.body}</dd>
              </div>
            ))}
          </dl>
        </section>
      </main>

      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {COMPANY_INFO.YEAR} {COMPANY_INFO.NAME}
          </p>
          <nav className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href={`/privacy${legalAnchor}`} className="hover:text-foreground">
              {copy.footer.privacy}
            </Link>
            <Link href={`/terms${legalAnchor}`} className="hover:text-foreground">
              {copy.footer.terms}
            </Link>
            <a href={`mailto:${COMPANY_INFO.EMAIL}`} className="hover:text-foreground">
              {copy.footer.contact}
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}

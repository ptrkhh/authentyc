import Link from 'next/link';
import { PageAnalytics } from '@/components/analytics/PageAnalytics';
import { SignupForm } from '@/components/landing/SignupForm';
import { COMPANY_INFO } from '@/lib/constants';
import type { Copy } from '@/lib/copy';

const sectionClass = 'mx-auto max-w-6xl px-6 py-16';
const h2Class = 'font-display text-3xl font-semibold';

/** One landing page per side: employers in English, workers in Bahasa Indonesia. */
export function Landing({ copy }: { copy: Copy }) {
  // The legal pages hold both languages; #id jumps to the Indonesian half.
  const legalAnchor = copy.lang === 'id' ? '#id' : '';

  return (
    <div lang={copy.lang} className="min-h-screen bg-dark-950">
      <PageAnalytics />
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-6">
        <span className="font-display text-xl font-bold">{COMPANY_INFO.NAME}</span>
        <Link
          href={copy.switchLink.href}
          hrefLang={copy.switchLink.lang}
          lang={copy.switchLink.lang}
          className="text-right text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          {copy.switchLink.label}
        </Link>
      </header>

      <main id="main-content">
        <section className="mx-auto grid max-w-6xl gap-12 px-6 pb-16 pt-8 lg:grid-cols-[1.2fr_1fr] lg:pt-16">
          <div>
            <p className="text-sm font-medium text-brand-primary">{copy.hero.eyebrow}</p>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-5xl">{copy.hero.title}</h1>
            <p className="mt-6 text-lg text-muted-foreground">{copy.hero.subtitle}</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-dark-900 p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold">{copy.form.heading}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{copy.form.body}</p>
            <SignupForm side={copy.side} form={copy.form} />
          </div>
        </section>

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

        <section className={sectionClass}>
          <h2 className={h2Class}>{copy.roles.heading}</h2>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {copy.roles.items.map((role) => (
              <li key={role.title} className="rounded-xl bg-dark-900 p-6">
                <h3 className="text-lg font-semibold">{role.title}</h3>
                <p className="mt-2 text-muted-foreground">{role.body}</p>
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
          <nav className="flex gap-6">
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

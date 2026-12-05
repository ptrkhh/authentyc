import Link from 'next/link';

export type LegalSection = { heading: string; body: string[] };
type Version = { language: string; updated: string; sections: LegalSection[] };

/** A legal page in English and Bahasa Indonesia; #id links to the Indonesian half. */
export function LegalPage({ title, en, id }: { title: string; en: Version; id: Version }) {
  return (
    <main id="main-content" className="mx-auto max-w-3xl px-6 py-16">
      <Link href="/" className="text-sm text-brand-primary underline underline-offset-4">
        ← Authentyc
      </Link>
      <h1 className="mt-8 font-display text-4xl font-bold">{title}</h1>
      <p className="mt-4 text-sm">
        <a href="#id" lang="id" className="text-brand-primary underline underline-offset-4">
          Baca dalam Bahasa Indonesia
        </a>
      </p>
      {[
        { lang: 'en', anchor: 'en', version: en },
        { lang: 'id', anchor: 'id', version: id },
      ].map(({ lang, anchor, version }) => (
        <section key={lang} id={anchor} lang={lang} className="mt-12 border-t border-white/10 pt-10">
          <h2 className="font-display text-2xl font-semibold">{version.language}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{version.updated}</p>
          {version.sections.map((section) => (
            <div key={section.heading} className="mt-8">
              <h3 className="text-lg font-semibold">{section.heading}</h3>
              {section.body.map((paragraph) => (
                <p key={paragraph} className="mt-3 text-muted-foreground">
                  {paragraph}
                </p>
              ))}
            </div>
          ))}
        </section>
      ))}
    </main>
  );
}

/**
 * Root Layout
 *
 * App-wide layout with SEO metadata.
 */

import type { Metadata } from 'next';
import { Inter, Space_Grotesk } from 'next/font/google';
import './globals.css';
import { COMPANY_INFO, SITE_URL } from '@/lib/constants';
import { pageLang } from '@/lib/lvc/metadata';
import { STRINGS } from '@/lib/lvc/strings';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inter',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-space-grotesk',
});

const title = 'Authentyc: coding challenges for developers who build with AI';
const description =
  'Authentyc runs LeetVibeCode: free coding challenges you solve with any AI you like. Hidden tests score your code, and you see it next to what AI scores alone.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  openGraph: { title, description, siteName: COMPANY_INFO.NAME, locale: 'en_US', type: 'website' },
  twitter: { card: 'summary_large_image', title, description },
  robots: { index: true, follow: true },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const lang = await pageLang();
  return (
    <html lang={lang} className={`${inter.variable} ${spaceGrotesk.variable}`}>
      <head>
        <link rel="icon" type="image/png" href="/favicon-96x96.png" sizes="96x96" />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
        <link rel="shortcut icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <meta name="apple-mobile-web-app-title" content="Authentyc" />
        <link rel="manifest" href="/site.webmanifest" />
      </head>
      <body className="antialiased font-sans">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-4 focus:left-4 focus:bg-brand-primary focus:text-white focus:px-4 focus:py-2 focus:rounded-md focus:text-sm">
          {STRINGS[lang].skip}
        </a>
        {children}
      </body>
    </html>
  );
}

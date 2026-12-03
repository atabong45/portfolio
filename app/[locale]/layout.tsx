import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import type { ReactNode } from 'react';
import { Assistant } from '@/components/assistant/Assistant';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { XrayController } from '@/components/xray/XrayController';
import type { Locale } from '@/content/schema';
import { routing } from '@/i18n/routing';
import { geist, geistMono, instrument } from '@/lib/fonts';
import { SITE_URL } from '@/lib/site';
import { TIER_SCRIPT } from '@/lib/tier-script';

/** Seules les langues connues existent : toute autre première partie d'URL (ex. /favicon.ico) donne une 404. */
export const dynamicParams = false;

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = { themeColor: '#07080b', colorScheme: 'dark' };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: 'meta' });
  return {
    metadataBase: new URL(SITE_URL),
    title: t('homeTitle'),
    description: t('homeDescription'),
    applicationName: t('siteName'),
    authors: [{ name: 'Stéphane Atabong', url: 'https://github.com/atabong45' }],
    openGraph: { type: 'website', siteName: t('siteName'), locale: locale === 'fr' ? 'fr_FR' : 'en_US' },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'nav' });

  return (
    <html
      lang={locale}
      data-tier="c"
      className={`${geist.variable} ${geistMono.variable} ${instrument.variable}`}
      suppressHydrationWarning
    >
      <head>
        {/* Doit s'exécuter avant le premier affichage : fixe le niveau d'expérience (conception 6.4). */}
        <script dangerouslySetInnerHTML={{ __html: TIER_SCRIPT }} />
      </head>
      <body>
        <a href="#contenu" className="skip-link">
          {t('skip')}
        </a>
        <Header locale={locale} />
        <main id="contenu" tabIndex={-1}>
          {children}
        </main>
        <Footer locale={locale} />
        <XrayController />
        <Assistant locale={locale} />
      </body>
    </html>
  );
}

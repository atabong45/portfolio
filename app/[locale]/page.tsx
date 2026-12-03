import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { ExperiencePage } from '@/components/facets/ExperiencePage';
import type { Locale } from '@/content/schema';
import { facetPath } from '@/lib/paths';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    alternates: {
      canonical: facetPath(locale as Locale, null),
      languages: { fr: facetPath('fr', null), en: facetPath('en', null) },
    },
  };
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = (await params) as { locale: Locale };
  setRequestLocale(locale);
  return <ExperiencePage locale={locale} facet={null} />;
}

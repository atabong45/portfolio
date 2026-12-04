import type { Metadata } from 'next';
import { fitDescription } from '@/lib/seo';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { ExperiencePage } from '@/components/facets/ExperiencePage';
import { FACET_IDS, LOCALES, type Locale } from '@/content/schema';
import { FACET_SLUGS, facetIdFromSlug, facetPath } from '@/lib/paths';
import { facetLabel, facetViews } from '@/lib/view';

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => FACET_IDS.map((id) => ({ locale, facette: FACET_SLUGS[id][locale] })));
}

type Params = { params: Promise<{ locale: string; facette: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { locale, facette } = await params;
  const l = locale as Locale;
  const id = facetIdFromSlug(l, facette);
  if (!id) return {};
  const t = await getTranslations({ locale: l, namespace: 'meta' });
  const view = facetViews(l).find((f) => f.id === id)!;
  return {
    title: t('facetTitle', { facet: facetLabel(l, id) }),
    description: fitDescription([view.subtitle, view.principle]),
    alternates: {
      canonical: facetPath(l, id),
      languages: { fr: facetPath('fr', id), en: facetPath('en', id) },
    },
  };
}

export default async function FacetPage({ params }: Params) {
  const { locale, facette } = await params;
  const l = locale as Locale;
  const id = facetIdFromSlug(l, facette);
  if (!id) notFound();
  setRequestLocale(l);
  return <ExperiencePage locale={l} facet={id} />;
}

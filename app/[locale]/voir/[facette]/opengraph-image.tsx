import { facets, profile } from '@/content';
import { FACET_IDS, LOCALES, type Locale } from '@/content/schema';
import { OG_SIZE, ogImage } from '@/lib/og';
import { FACET_SLUGS, facetIdFromSlug } from '@/lib/paths';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Stéphane Atabong';

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => FACET_IDS.map((id) => ({ locale, facette: FACET_SLUGS[id][locale] })));
}

export default async function Image({ params }: { params: Promise<{ locale: string; facette: string }> }) {
  const { locale, facette } = await params;
  const l = locale as Locale;
  const id = facetIdFromSlug(l, facette)!;
  const f = facets.find((x) => x.id === id)!;
  return ogImage({ kicker: `${profile.name} · ${f.label[l]}`, title: f.subtitle[l], subtitle: profile.title[l], active: id, footer: f.principle[l].slice(0, 90) });
}

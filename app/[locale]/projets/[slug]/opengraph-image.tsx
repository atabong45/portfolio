import { facets, profile, projects } from '@/content';
import { FACET_IDS, LOCALES, type Locale } from '@/content/schema';
import { OG_SIZE, ogImage } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Stéphane Atabong';

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => projects.map((p) => ({ locale, slug: p.slug })));
}

export default async function Image({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  const l = locale as Locale;
  const p = projects.find((x) => x.slug === slug)!;
  // La teinte est celle de la facette où le projet pèse le plus (première en cas d'égalité, dans l'ordre du spectre).
  const top = [...FACET_IDS].sort((a, b) => p.weights[b] - p.weights[a])[0]!;
  const f = facets.find((x) => x.id === top)!;
  return ogImage({ kicker: `${profile.name} · ${f.label[l]}`, title: p.title[l], subtitle: p.oneLiner[l], active: top, footer: p.stack.slice(0, 5).join(' · ') });
}

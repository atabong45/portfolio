import 'server-only';
import { facets, profile, projects, whiteLight } from '@/content';
import type { FacetId, Locale } from '@/content/schema';
import { facetPath } from './paths';

export type FigureView = { value: string; label: string };

export type FacetView = {
  id: FacetId;
  path: string;
  face: number;
  spectrum: number;
  label: string;
  level: 'coeur' | 'signature' | 'levier' | 'reflexe';
  subtitle: string;
  principle: string;
  proofs: FigureView[];
  highlights: string[];
  tools: string[];
};

export type WhiteLightView = { path: string; label: string; subtitle: string; proofs: FigureView[] };

export type ProjectView = {
  slug: string;
  title: string;
  oneLiner: string;
  status: 'production' | 'recherche' | 'academique' | 'personnel' | 'termine';
  period: string;
  role: string;
  tier: 'phare' | 'solide' | 'archive';
  weights: Record<FacetId, number>;
  readings: Partial<Record<FacetId, string>>;
  keyFigures: FigureView[];
  stack: string[];
  links: { code?: string[]; demo?: string };
  team?: string;
};

export function facetViews(locale: Locale): FacetView[] {
  return [...facets]
    .sort((a, b) => a.face - b.face)
    .map((f) => ({
      id: f.id,
      path: facetPath(locale, f.id),
      face: f.face,
      spectrum: f.spectrum,
      label: f.label[locale],
      level: f.level,
      subtitle: f.subtitle[locale],
      principle: f.principle[locale],
      proofs: f.proofs.map((p) => ({ value: p.value, label: p.label[locale] })),
      highlights: f.highlights.map((h) => h[locale]),
      tools: f.tools,
    }));
}

export function whiteLightView(locale: Locale): WhiteLightView {
  return {
    path: facetPath(locale, null),
    label: whiteLight.label[locale],
    subtitle: whiteLight.subtitle[locale],
    proofs: whiteLight.proofs.map((p) => ({ value: p.value, label: p.label[locale] })),
  };
}

export function projectViews(locale: Locale): ProjectView[] {
  return projects.map((p) => {
    const readings: Partial<Record<FacetId, string>> = {};
    for (const [k, v] of Object.entries(p.readings)) if (v) readings[k as FacetId] = v[locale];
    return {
      slug: p.slug,
      title: p.title[locale],
      oneLiner: p.oneLiner[locale],
      status: p.status,
      period: p.period,
      role: p.role[locale],
      tier: p.tier,
      weights: p.weights as Record<FacetId, number>,
      readings,
      keyFigures: p.keyFigures.map((k) => ({ value: k.value, label: k.label[locale] })),
      stack: p.stack,
      links: p.links,
      team: p.team?.[locale],
    };
  });
}

export function facetLabel(locale: Locale, id: FacetId): string {
  return facets.find((f) => f.id === id)!.label[locale];
}

export { profile };

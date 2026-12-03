import 'server-only';
import { facets, method, profile, projects, whiteLight } from '@/content';
import type { FacetId, Locale } from '@/content/schema';
import { layoutPlan, type Plan } from './blueprint';
import { facetPath } from './paths';

export type ProjectStatus = 'production' | 'recherche' | 'academique' | 'personnel' | 'termine' | 'stage';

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
  status: ProjectStatus;
  period?: string;
  role: string;
  tier: 'phare' | 'solide' | 'archive';
  weights: Record<FacetId, number>;
  readings: Partial<Record<FacetId, string>>;
  keyFigures: FigureView[];
  stack: string[];
  links: { code?: string[]; demo?: string };
  team?: string;
  layers: LayerView[];
  /** Plan compact pour les cartes (radiographie). */
  plan: Plan;
  media: { src: string; alt: string; credit: string }[];
};

export type LayerView = { id: string; title: string; components: { name: string; note?: string }[] };

export function planFor(layers: LayerView[], compact: boolean, label = ''): Plan {
  return layoutPlan(
    layers.map((l) => ({ id: l.id, title: l.title, components: l.components.map((c) => c.name) })),
    compact ? { width: 640, compact: true, label } : { width: 820, label },
  );
}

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
    const layers: LayerView[] = p.layers.map((l) => ({
      id: l.id,
      title: l.title[locale],
      components: l.components.map((c) => ({ name: typeof c.name === 'string' ? c.name : c.name[locale], note: c.note?.[locale] })),
    }));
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
      layers,
      plan: planFor(layers, true),
      media: p.media.map((m) => ({ src: m.src, alt: m.alt[locale], credit: m.credit })),
    };
  });
}

export function facetLabel(locale: Locale, id: FacetId): string {
  return facets.find((f) => f.id === id)!.label[locale];
}

export { profile };

export type DecisionView = { title: string; choice: string; why: string };
export type ProjectDetail = {
  problem: string;
  work: string;
  results?: string;
  limits?: string;
  decisions: DecisionView[];
};

/** Sections rédigées d'une fiche : gardées hors de ProjectView pour ne pas alourdir les données de l'accueil. */
export function projectDetail(locale: Locale, slug: string): ProjectDetail | undefined {
  const p = projects.find((x) => x.slug === slug);
  if (!p) return undefined;
  return {
    problem: p.body.problem[locale],
    work: p.body.work[locale],
    results: p.body.results?.[locale],
    limits: p.body.limits?.[locale],
    decisions: p.decisions.map((d) => ({ title: d.title[locale], choice: d.choice[locale], why: d.why[locale] })),
  };
}

export type MethodStepView = { id: string; title: string; text: string; project: { slug: string; title: string }; proof: string };

export function methodViews(locale: Locale): MethodStepView[] {
  return method.map((m) => {
    const p = projects.find((x) => x.slug === m.proof.project);
    if (!p) throw new Error(`Méthode : projet inconnu « ${m.proof.project} »`);
    return { id: m.id, title: m.title[locale], text: m.text[locale], project: { slug: p.slug, title: p.title[locale] }, proof: m.proof.text[locale] };
  });
}

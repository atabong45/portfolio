import type { FacetId } from '@/content/schema';

export type Weights = Record<FacetId, number>;
export type Tier = 'phare' | 'solide' | 'archive';

const TINT_KEY: Record<FacetId, string> = {
  ia: 'ia',
  architecture: 'archi',
  'back-end': 'back',
  'front-end': 'front',
  devops: 'devops',
  securite: 'secu',
};

/** Variable CSS de la teinte d'une facette (jetons --f-*). */
export function tintVar(id: FacetId | null): string {
  return id ? `var(--f-${TINT_KEY[id]})` : 'var(--color-paper)';
}

const TIER_RANK: Record<Tier, number> = { phare: 0, solide: 1, archive: 2 };

/** Coefficients de la lumière blanche : cœur et signature d'abord (conception, section 8.4). */
export const WHITE_LIGHT_COEFFS: Weights = {
  architecture: 1.3,
  ia: 1.3,
  'back-end': 1,
  'front-end': 1,
  devops: 1,
  securite: 0.8,
};

export function score(weights: Weights, facet: FacetId | null): number {
  if (facet) return weights[facet];
  return (Object.keys(WHITE_LIGHT_COEFFS) as FacetId[]).reduce((s, f) => s + weights[f] * WHITE_LIGHT_COEFFS[f], 0);
}

/** Ordre des projets pour une facette : poids décroissant, puis rang, puis ordre d'origine. */
export function orderProjects<T extends { weights: Weights; tier: Tier }>(projects: readonly T[], facet: FacetId | null): T[] {
  return projects
    .map((p, i) => ({ p, i }))
    .sort((a, b) => {
      const d = score(b.p.weights, facet) - score(a.p.weights, facet);
      if (d !== 0) return d;
      const t = TIER_RANK[a.p.tier] - TIER_RANK[b.p.tier];
      return t !== 0 ? t : a.i - b.i;
    })
    .map(({ p }) => p);
}

/** Projets réellement pertinents pour une facette (poids ≥ 1) ; la lumière blanche montre tout. */
export function relevant<T extends { weights: Weights }>(projects: readonly T[], facet: FacetId | null): T[] {
  return facet ? projects.filter((p) => p.weights[facet] >= 1) : [...projects];
}

/** Rotation du prisme (radians, autour de Y) pour présenter une face donnée à la caméra. */
export function faceAngle(face: number): number {
  return -face * (Math.PI / 3);
}

/** Angle cible le plus proche de l'angle courant (évite les tours complets). */
export function nearestAngle(current: number, target: number): number {
  const full = Math.PI * 2;
  let t = target;
  while (t - current > Math.PI) t -= full;
  while (t - current < -Math.PI) t += full;
  return t;
}

/** Face la plus proche d'un angle de rotation donné. */
export function faceFromAngle(angle: number): number {
  const step = Math.PI / 3;
  const idx = Math.round(-angle / step);
  return ((idx % 6) + 6) % 6;
}

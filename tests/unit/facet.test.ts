import { describe, expect, it } from 'vitest';
import type { FacetId } from '@/content/schema';
import { faceAngle, faceFromAngle, nearestAngle, orderProjects, relevant, score } from '@/lib/facet';

const w = (o: Partial<Record<FacetId, number>>) =>
  ({ ia: 0, architecture: 0, 'back-end': 0, 'front-end': 0, devops: 0, securite: 0, ...o }) as Record<FacetId, number>;

const projects = [
  { slug: 'a', tier: 'solide' as const, weights: w({ ia: 3 }) },
  { slug: 'b', tier: 'phare' as const, weights: w({ architecture: 3, ia: 1 }) },
  { slug: 'c', tier: 'phare' as const, weights: w({ ia: 3 }) },
  { slug: 'd', tier: 'archive' as const, weights: w({ 'front-end': 2 }) },
];

describe('ordre des projets', () => {
  it('trie par poids, puis par rang, puis par ordre d’origine', () => {
    expect(orderProjects(projects, 'ia').map((p) => p.slug)).toEqual(['c', 'a', 'b', 'd']);
    expect(orderProjects(projects, 'architecture').map((p) => p.slug)).toEqual(['b', 'c', 'a', 'd']);
  });
  it('lumière blanche : coefficients cœur et signature', () => {
    expect(score(w({ architecture: 1 }), null)).toBeCloseTo(1.3);
    expect(score(w({ securite: 1 }), null)).toBeCloseTo(0.8);
    expect(orderProjects(projects, null).map((p) => p.slug)).toEqual(['b', 'c', 'a', 'd']);
  });
  it('ne modifie pas la liste d’origine', () => {
    const copy = projects.map((p) => p.slug);
    orderProjects(projects, 'ia');
    expect(projects.map((p) => p.slug)).toEqual(copy);
  });
  it('filtre les projets pertinents', () => {
    expect(relevant(projects, 'front-end').map((p) => p.slug)).toEqual(['d']);
    expect(relevant(projects, null)).toHaveLength(4);
  });
});

describe('géométrie du prisme', () => {
  it('chaque face a un angle et se retrouve depuis cet angle', () => {
    for (let f = 0; f < 6; f++) expect(faceFromAngle(faceAngle(f))).toBe(f);
    expect(faceFromAngle(faceAngle(2) + 0.4)).toBe(2);
    expect(faceFromAngle(faceAngle(5) - 2 * Math.PI * 3)).toBe(5);
  });
  it('prend le chemin le plus court', () => {
    const t = nearestAngle(0.1, faceAngle(5));
    expect(Math.abs(t - 0.1)).toBeLessThanOrEqual(Math.PI);
    expect(faceFromAngle(t)).toBe(5);
  });
});

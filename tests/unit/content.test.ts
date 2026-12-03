import { describe, expect, it } from 'vitest';
import { facets, profile, projects, timeline, whiteLight } from '@/content';
import { FACET_IDS } from '@/content/schema';
import { FACET_SLUGS } from '@/lib/paths';
import fr from '@/messages/fr.json';
import en from '@/messages/en.json';

/** Mentions interdites (conception 8.7). La liste est volontairement codée ici, hors du contenu. */
const FORBIDDEN = [/\bSABC\b/i, /young graduate/i, /traceops/i, /lune rouge/i, /kaizen/i];

const allText = JSON.stringify({ facets, profile, projects, timeline, whiteLight, fr, en });

describe('contenu', () => {
  it('ne contient aucune mention interdite', () => {
    for (const re of FORBIDDEN) expect(allText).not.toMatch(re);
  });

  it('a six facettes cohérentes avec les slugs d’URL', () => {
    expect(facets.map((f) => f.id).sort()).toEqual([...FACET_IDS].sort());
    for (const f of facets) expect(f.slug).toEqual(FACET_SLUGS[f.id]);
    expect(new Set(facets.map((f) => f.face)).size).toBe(6);
  });

  it('chaque facette a au moins deux projets pertinents (3 exigés à la passe 3)', () => {
    for (const id of FACET_IDS) expect(projects.filter((p) => p.weights[id] >= 2).length).toBeGreaterThanOrEqual(2);
  });

  it('chaque chiffre affiché a une source', () => {
    for (const f of [...facets.flatMap((x) => x.proofs), ...whiteLight.proofs, ...projects.flatMap((p) => p.keyFigures)])
      expect(f.source.length).toBeGreaterThan(3);
  });

  it('les deux fichiers de libellés ont les mêmes clés', () => {
    const keys = (o: object, p = ''): string[] =>
      Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}`]));
    expect(keys(en).sort()).toEqual(keys(fr).sort());
  });

  it('applique les réponses de Stéphane (décembre 2026)', () => {
    expect(allText).toMatch(/4 workflows/);
    expect(allText).toMatch(/Deep Isolation Forest/);
    expect(timeline.experience.some((e) => e.org === 'AGT Technologie')).toBe(true);
  });
});

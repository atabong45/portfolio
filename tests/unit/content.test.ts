import { describe, expect, it } from 'vitest';
import { facets, method, profile, projects, timeline, whiteLight } from '@/content';
import { FACET_IDS, type Localized } from '@/content/schema';
import { FACET_SLUGS } from '@/lib/paths';
import fr from '@/messages/fr.json';
import en from '@/messages/en.json';

/** Mentions interdites (conception 8.7). La liste est volontairement codée ici, hors du contenu. */
const FORBIDDEN = [/\bSABC\b/i, /young graduate/i, /traceops/i, /lune rouge/i, /kaizen/i, /SECRET_KEY/, /db\.sqlite3/];

const allText = JSON.stringify({ facets, profile, projects, timeline, whiteLight, method, fr, en });

/** Tous les textes localisés du contenu, pour contrôler les deux langues d'un seul coup. */
function localizedTexts(): { where: string; value: Localized }[] {
  const out: { where: string; value: Localized }[] = [];
  const walk = (node: unknown, where: string) => {
    if (!node || typeof node !== 'object') return;
    const o = node as Record<string, unknown>;
    if (typeof o.fr === 'string' && typeof o.en === 'string' && Object.keys(o).length === 2) {
      out.push({ where, value: o as Localized });
      return;
    }
    for (const [k, v] of Object.entries(o)) walk(v, `${where}.${k}`);
  };
  walk({ profile, facets, whiteLight, projects, timeline, method }, 'contenu');
  return out;
}

describe('contenu', () => {
  it('ne contient aucune mention interdite', () => {
    for (const re of FORBIDDEN) expect(allText).not.toMatch(re);
  });

  it('a six facettes cohérentes avec les slugs d’URL', () => {
    expect(facets.map((f) => f.id).sort()).toEqual([...FACET_IDS].sort());
    for (const f of facets) expect(f.slug).toEqual(FACET_SLUGS[f.id]);
    expect(new Set(facets.map((f) => f.face)).size).toBe(6);
  });

  it('chaque facette a au moins trois projets de poids ≥ 2 (conception 6.5)', () => {
    for (const id of FACET_IDS) expect(projects.filter((p) => p.weights[id] >= 2).length, id).toBeGreaterThanOrEqual(3);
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

describe('fiches projets (passe 3)', () => {
  it('les projets phares et solides ont résultats et limites ; tous ont problème et travail', () => {
    for (const p of projects) {
      expect(p.body.problem.fr.length, p.slug).toBeGreaterThan(40);
      if (p.tier !== 'archive') {
        expect(p.body.results, `${p.slug} : résultats`).toBeDefined();
        expect(p.body.limits, `${p.slug} : limites`).toBeDefined();
      }
    }
  });

  it('les projets phares ont des décisions d’architecture', () => {
    for (const p of projects.filter((x) => x.tier === 'phare')) expect(p.decisions.length, p.slug).toBeGreaterThanOrEqual(1);
  });

  it('chaque projet a au moins une couche, une lecture et un lien de dépôt vers GitHub ou un https valide', () => {
    for (const p of projects) {
      expect(p.layers.length, p.slug).toBeGreaterThan(0);
      expect(Object.keys(p.readings).length, p.slug).toBeGreaterThan(0);
      for (const l of [...(p.links.code ?? []), ...(p.links.demo ? [p.links.demo] : [])]) expect(l.startsWith('https://')).toBe(true);
    }
  });

  it('les noms de composants en chaîne simple sont des termes techniques, sans mot français', () => {
    const french = /[àâçéèêëîïôûùü]|\b(de|des|du|et|le|la|les|pour|en|par|avec|sans|un|une)\b/;
    for (const p of projects)
      for (const l of p.layers)
        for (const c of l.components) if (typeof c.name === 'string') expect(c.name, `${p.slug}/${l.id}`).not.toMatch(french);
  });

  it('les textes anglais ne sont pas des copies des textes français (sauf noms propres)', () => {
    const same = localizedTexts().filter(({ value }) => value.fr === value.en && value.fr.length > 40);
    expect(same.map((s) => s.where)).toEqual([]);
  });

  it('les images ont un texte alternatif dans les deux langues et un crédit', () => {
    for (const p of projects)
      for (const m of p.media) {
        expect(m.alt.fr.length).toBeGreaterThan(8);
        expect(m.alt.en.length).toBeGreaterThan(8);
        expect(m.credit).toBeTruthy();
      }
  });

  it('« Comment je conçois » référence des projets existants, dans l’ordre des six étapes', () => {
    expect(method.map((m) => m.id)).toEqual(['comprendre', 'modeliser', 'decider', 'construire', 'prouver', 'exploiter']);
    for (const m of method) expect(projects.some((p) => p.slug === m.proof.project), m.id).toBe(true);
  });

  it('la liste des projets couvre ceux de la conception 8.4 (sans l’ancien site)', () => {
    const slugs = projects.map((p) => p.slug);
    for (const s of ['makora', 'agt-assist', 'assistant-support-rag', 'bus-station', 'unity', 'odoo-migration-auditor', 'andjeun-etl', 'classification-trafic-reseau', 'ce-site', 'imgproc', 'uml-vers-java', 'imagerie-medicale'])
      expect(slugs).toContain(s);
  });

  it('le dépôt d’Odoo Migration Auditor n’est pas lié tant qu’il contient des secrets (suivi)', () => {
    const odoo = projects.find((p) => p.slug === 'odoo-migration-auditor')!;
    expect(odoo.links.code).toBeUndefined();
  });
});

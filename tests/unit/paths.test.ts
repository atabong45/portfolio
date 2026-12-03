import { describe, expect, it } from 'vitest';
import { FACET_IDS } from '@/content/schema';
import { cvPath, facetFromPath, facetIdFromSlug, facetPath, homeAnchor, otherLocalePath, routePath } from '@/lib/paths';

describe('chemins localisés', () => {
  it('construit une URL par facette et par langue', () => {
    expect(facetPath('fr', 'ia')).toBe('/voir/ia');
    expect(facetPath('en', 'ia')).toBe('/en/view/ai');
    expect(facetPath('fr', 'securite')).toBe('/voir/securite');
    expect(facetPath('en', 'securite')).toBe('/en/view/security');
    expect(facetPath('fr', null)).toBe('/');
    expect(facetPath('en', null)).toBe('/en');
  });

  it('retrouve la facette depuis l’URL, aller-retour pour toutes les facettes', () => {
    for (const id of FACET_IDS) {
      expect(facetFromPath(facetPath('fr', id))).toBe(id);
      expect(facetFromPath(facetPath('en', id))).toBe(id);
      expect(facetFromPath(facetPath('en', id) + '/')).toBe(id);
    }
    expect(facetFromPath('/')).toBeNull();
    expect(facetFromPath('/en')).toBeNull();
    expect(facetFromPath('/projets')).toBeUndefined();
    expect(facetFromPath('/voir/inconnue')).toBeUndefined();
  });

  it('traduit les slugs', () => {
    expect(facetIdFromSlug('en', 'ai')).toBe('ia');
    expect(facetIdFromSlug('fr', 'ai')).toBeUndefined();
  });

  it('donne l’équivalent dans l’autre langue', () => {
    expect(otherLocalePath('/voir/ia')).toEqual({ locale: 'en', path: '/en/view/ai' });
    expect(otherLocalePath('/en/view/security')).toEqual({ locale: 'fr', path: '/voir/securite' });
    expect(otherLocalePath('/projets')).toEqual({ locale: 'en', path: '/en/projects' });
    expect(otherLocalePath('/en/quick-read')).toEqual({ locale: 'fr', path: '/lecture' });
    expect(otherLocalePath('/')).toEqual({ locale: 'en', path: '/en' });
  });

  it('routes simples, ancres et CV', () => {
    expect(routePath('fr', '/')).toBe('/');
    expect(routePath('en', '/lecture')).toBe('/en/quick-read');
    expect(homeAnchor('fr', 'contact')).toBe('/#contact');
    expect(homeAnchor('en', 'contact')).toBe('/en#contact');
    expect(cvPath('fr')).toBe('/cv');
    expect(cvPath('en')).toBe('/en/resume');
  });
});

describe('chemins internes côté serveur', () => {
  it('tolère le préfixe /fr et les segments français sous /en', () => {
    expect(facetFromPath('/fr/voir/ia')).toBe('ia');
    expect(facetFromPath('/fr')).toBeNull();
    expect(facetFromPath('/en/voir/ai')).toBe('ia');
    expect(otherLocalePath('/fr/voir/ia').path).toBe('/en/view/ai');
    expect(otherLocalePath('/en/voir/ai').path).toBe('/voir/ia');
    expect(otherLocalePath('/en/projets').path).toBe('/projets');
    expect(otherLocalePath('/fr/lecture').path).toBe('/en/quick-read');
  });
});

describe('fiches projet', () => {
  it('ont une URL par langue et un équivalent dans l’autre langue', async () => {
    const { projectPath } = await import('@/lib/paths');
    expect(projectPath('fr', 'makora')).toBe('/projets/makora');
    expect(projectPath('en', 'makora')).toBe('/en/projects/makora');
    expect(otherLocalePath('/projets/makora').path).toBe('/en/projects/makora');
    expect(otherLocalePath('/en/projects/agt-assist').path).toBe('/projets/agt-assist');
  });
});

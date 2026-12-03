import { describe, expect, it } from 'vitest';
import { buildAllowed, buildDossier, estimateTokens } from '@/lib/assistant/context';

const FORBIDDEN = [/\bSABC\b/i, /young graduate/i, /traceops/i, /lune rouge/i, /kaizen/i, /SECRET_KEY/, /db\.sqlite3/, /(?:google|gemini).{0,80}(?:donn[ée]es|data|train|entra[iî]n)/i];

describe('dossier de l’assistant (conception 7.9)', () => {
  for (const locale of ['fr', 'en'] as const) {
    const d = buildDossier(locale);
    it(`${locale} : ne contient aucune mention interdite`, () => {
      for (const re of FORBIDDEN) expect(d).not.toMatch(re);
    });
    it(`${locale} : reste sous 15 000 jetons estimés`, () => {
      console.info(`dossier ${locale} : ${d.length} caractères, ~${estimateTokens(d)} jetons`);
      expect(estimateTokens(d)).toBeLessThan(15000);
    });
    it(`${locale} : contient les projets et les coordonnées officielles`, () => {
      expect(d).toContain('### makora');
      expect(d).toContain('stephaneatabong45@gmail.com');
    });
  }

  it('autorise seulement des cibles tirées du contenu', () => {
    const a = buildAllowed();
    expect(a.projectSlugs.has('makora')).toBe(true);
    expect(a.facets.size).toBe(6);
    expect(a.phoneDigits).toBe('237671949527');
    expect(a.urlPrefixes.some((u) => u.includes('github.com/atabong45'))).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { presets } from '@/content/assistant';
import { buildAllowed } from '@/lib/assistant/context';
import { checkOutput } from '@/lib/assistant/guards';

const FORBIDDEN = [/\bSABC\b/i, /young graduate/i, /traceops/i, /lune rouge/i, /kaizen/i, /(?:google|gemini).{0,80}(?:donn[ée]es|data)/i];
const allowed = buildAllowed();

describe('questions préécrites (conception 7.3)', () => {
  it('sont au nombre de huit, avec des identifiants uniques', () => {
    expect(presets).toHaveLength(8);
    expect(new Set(presets.map((p) => p.id)).size).toBe(8);
  });

  for (const p of presets) {
    for (const locale of ['fr', 'en'] as const) {
      it(`${p.id} (${locale}) passe les mêmes contrôles que le modèle`, () => {
        const text = JSON.stringify(p);
        for (const re of FORBIDDEN) expect(text).not.toMatch(re);
        const v = checkOutput({ answer: p.answer[locale], known: true, actions: p.actions, followUps: [] }, locale, allowed);
        expect(v).toEqual(expect.objectContaining({ ok: true }));
      });
    }
  }
});

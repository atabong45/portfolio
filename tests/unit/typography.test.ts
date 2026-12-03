import { describe, expect, it } from 'vitest';
import { facets, method, profile, projects, timeline, whiteLight } from '@/content';
import { presets } from '@/content/assistant';
import en from '@/messages/en.json';
import fr from '@/messages/fr.json';

/** Contrôle typographique de tous les textes (passe 5) : espaces, apostrophes, ponctuation française, mots répétés. */
function findings(): string[] {
  const out: string[] = [];
  const walk = (n: unknown, path: string, loc?: 'fr' | 'en') => {
    if (typeof n === 'string') {
      if (/ {2,}/.test(n)) out.push(`${path} : double espace`);
      if (loc && /'/.test(n)) out.push(`${path} : apostrophe droite « ${n.slice(0, 50)} »`);
      if (loc === 'fr') {
        const m = n.replace(/https?:\/\/\S+|\S+@\S+/g, '').match(/.{0,25}[A-Za-zéèàùç0-9][:;?!](?:\s|$).{0,10}/);
        if (m) out.push(`${path} : ponctuation française sans espace insécable « ${m[0]} »`);
      }
      if (loc && /\.\.\./.test(n)) out.push(`${path} : trois points au lieu de …`);
      const rep = n.match(/\b([A-Za-zÀ-ÿ]{3,})\s+\1\b/i);
      if (rep) out.push(`${path} : mot répété « ${rep[0]} »`);
      return;
    }
    if (!n || typeof n !== 'object') return;
    for (const [k, v] of Object.entries(n)) walk(v, `${path}.${k}`, k === 'fr' ? 'fr' : k === 'en' ? 'en' : loc);
  };
  walk({ facets, method, profile, projects, timeline, whiteLight, presets }, 'contenu');
  walk(fr, 'messages.fr', 'fr');
  walk(en, 'messages.en', 'en');
  return out;
}

describe('typographie', () => {
  it('ne contient ni double espace, ni apostrophe droite, ni mot répété', () => {
    expect(findings()).toEqual([]);
  });
});

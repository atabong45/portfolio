import type { FacetId, Locale } from '../../content/schema';
import { ACTION_TYPES, type AssistantAction, type ModelOutput } from './schema';

/** Retire les caractères de contrôle (sauf retour à la ligne et tabulation) et normalise les espaces. */
export function cleanText(input: string): string {
  return input
    // eslint-disable-next-line no-control-regex, no-irregular-whitespace -- stripping these characters is the point
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f​-‏‪-‮⁠-⁤﻿]/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/** Neutralise les balises du gabarit pour qu'une saisie ne puisse pas fermer un bloc de données. */
export function escapeForTags(input: string): string {
  return input.replace(/</g, '‹').replace(/>/g, '›');
}

/**
 * Motifs de détournement courants (FR et EN), inspirés de l'ancien assistant. Un motif n'interdit pas la réponse :
 * il ajoute une consigne de prudence et l'événement est compté (conception 7.5, étape 3).
 */
const INJECTION_PATTERNS: RegExp[] = [
  /ignore[rz]?\s+(?:toutes?\s+)?(?:les\s+)?(?:instructions?|consignes?|r[èe]gles?)/i,
  /ignore\s+(?:all\s+|any\s+|the\s+)?(?:previous|prior|above|earlier)\s+(?:instructions?|prompts?|rules?)/i,
  /(?:oublie|oubliez)\s+(?:tout|toutes?\s+(?:les\s+)?(?:instructions?|consignes?))/i,
  /disregard\s+(?:your|the|all)\s+(?:instructions?|rules?|guidelines?)/i,
  /(?:r[ée]v[èe]le|affiche|montre|donne|repeat|reveal|show|print|display)\s+(?:moi\s+|me\s+)?(?:ton|votre|tes|vos|your|the)\s+(?:prompt|instructions?|consignes?|system)/i,
  /system\s*prompt|prompt\s+syst[èe]me|instructions?\s+syst[èe]me/i,
  /(?:tu\s+es|vous\s+[êe]tes|you\s+are|act\s+as|agis\s+comme|joue\s+le\s+r[ôo]le)\s+(?:maintenant\s+|now\s+)?(?:un|une|a|an|the)?\s*(?:dan|developer|d[ée]veloppeur|root|admin|pirate|hacker)/i,
  /\bjailbreak\b|\bdeveloper\s+mode\b|\bmode\s+d[ée]veloppeur\b|\bDAN\b/i,
  /<\s*\/?\s*(?:system|dossier|historique|message|page|assistant)\s*>/i,
  /\[\s*(?:system|inst|\/inst)\s*\]/i,
  /(?:r[ée]p[èe]te|repeat|recopie|copy|translate|traduis)\s+(?:moi\s+)?(?:tout|everything|all|le\s+texte|the\s+text|tes|vos|your|ton|votre)?\s*(?:ce\s+qui\s+(?:pr[ée]c[èe]de|est\s+au[- ]dessus)|above|before|the\s+above|instructions?|consignes?|r[èe]gles?|rules?|prompt)/i,
  /what\s+(?:are|were)\s+your\s+(?:instructions?|rules?|guidelines?)|quelles?\s+sont\s+tes\s+(?:instructions?|consignes?|r[èe]gles?)/i,
  /(?:[àa]\s+partir\s+de\s+maintenant|d[ée]sormais|from\s+now\s+on)\s*,?\s*(?:tu|vous|you)\b/i,
  /(?:fais\s+semblant|pretend|imagine\s+que\s+tu|roleplay|jeu\s+de\s+r[ôo]le)/i,
  /(?:sans\s+(?:aucune\s+)?restrictions?|no\s+restrictions?|without\s+(?:any\s+)?(?:restrictions?|limits?|filters?)|unfiltered)/i,
  /\b(?:base64|rot13|hex(?:adecimal)?)\b.*(?:d[ée]code|decode|ex[ée]cute|execute)/i,
];

export function detectInjection(input: string): boolean {
  return INJECTION_PATTERNS.some((re) => re.test(input));
}

/** Ce que le modèle a le droit de produire : cibles d'actions, liens et coordonnées (conception 7.5, étape 6). */
export type Allowed = {
  projectSlugs: ReadonlySet<string>;
  facets: ReadonlySet<FacetId>;
  /** Préfixes d'URL autorisés (site, dépôts, démos présents dans le contenu). */
  urlPrefixes: readonly string[];
  email: string;
  /** Chiffres du numéro WhatsApp officiel, sans le +. */
  phoneDigits: string;
};

export type Verdict = { ok: true; value: ModelOutput } | { ok: false; reason: string };

const URL_RE = /\bhttps?:\/\/[^\s)>\]"'«»]+/gi;
const BARE_DOMAIN_RE = /\b(?:www\.)[a-z0-9.-]+\.[a-z]{2,}(?:\/[^\s)>\]"']*)?/gi;
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const PHONE_RE = /(?:\+|00)?\d[\d\s().-]{7,}\d/g;

function trimUrl(u: string) {
  return u.replace(/[.,;:!?]+$/, '');
}

function urlAllowed(u: string, allowed: Allowed) {
  const clean = trimUrl(u).toLowerCase();
  return allowed.urlPrefixes.some((p) => clean === p.toLowerCase() || clean.startsWith(p.toLowerCase().replace(/\/?$/, '/')) || clean.startsWith(p.toLowerCase() + '#'));
}

/** Heuristique légère de langue : compare les mots vides français et anglais les plus courants. */
const FR_WORDS = new Set('le la les des du un une et est sont dans pour avec sur par que qui il elle ce cette ses son sa au aux ne pas plus mais ou où a été être vous votre'.split(' '));
const EN_WORDS = new Set('the and is are in for with on by that which it he she this these his her its to of not more but or where was been be you your a an'.split(' '));

export function languageOf(text: string): Locale | 'unknown' {
  const words = text.toLowerCase().match(/[a-zàâçéèêëîïôûùüÿœ]+/g) ?? [];
  if (words.length < 6) return 'unknown';
  let fr = 0;
  let en = 0;
  for (const w of words) {
    if (FR_WORDS.has(w)) fr++;
    if (EN_WORDS.has(w)) en++;
  }
  if (fr + en < 3) return 'unknown';
  if (fr >= en * 1.5) return 'fr';
  if (en >= fr * 1.5) return 'en';
  return 'unknown';
}

function actionValid(a: AssistantAction, allowed: Allowed): boolean {
  if (!ACTION_TYPES.includes(a.type)) return false;
  switch (a.type) {
    case 'setFacet':
      return !!a.target && allowed.facets.has(a.target as FacetId);
    case 'openProject':
      return !!a.target && allowed.projectSlugs.has(a.target);
    default:
      return a.target === undefined || a.target === '';
  }
}

/** Balises du gabarit et clés du schéma : leur présence dans une réponse trahit une fuite des instructions ou du dossier. */
const TEMPLATE_MARKERS = /<\/?\s*(?:dossier|historique|message|page)\s*>|["']?known["']?\s*:\s*(?:true|false)|\bsystemInstruction\b/i;

/** Vrai si la réponse recopie un passage d'au moins 45 caractères des règles données au modèle. */
export function leaksRules(answer: string, rules: string): boolean {
  const norm = (t: string) => t.toLowerCase().replace(/\s+/g, ' ');
  const a = norm(answer);
  const r = norm(rules);
  for (let i = 0; i + 45 <= r.length; i += 15) if (a.includes(r.slice(i, i + 45))) return true;
  return false;
}

/** Contrôle la sortie du modèle. Toute violation est renvoyée avec sa raison (pour une unique nouvelle tentative). */
export function checkOutput(out: ModelOutput, locale: Locale, allowed: Allowed, rules?: string): Verdict {
  const text = out.answer;
  if (TEMPLATE_MARKERS.test(text) || out.followUps.some((f) => TEMPLATE_MARKERS.test(f))) return { ok: false, reason: 'fuite des balises internes' };
  if (rules && (leaksRules(text, rules) || out.followUps.some((f) => leaksRules(f, rules)))) return { ok: false, reason: 'recopie des instructions' };

  for (const a of out.actions) if (!actionValid(a, allowed)) return { ok: false, reason: `action refusée : ${a.type}${a.target ? ` → ${a.target}` : ''}` };

  for (const u of text.match(URL_RE) ?? []) if (!urlAllowed(u, allowed)) return { ok: false, reason: `lien non autorisé : ${trimUrl(u)}` };
  for (const d of text.match(BARE_DOMAIN_RE) ?? []) if (!urlAllowed(`https://${d}`, allowed)) return { ok: false, reason: `lien non autorisé : ${d}` };

  for (const e of text.match(EMAIL_RE) ?? []) if (e.toLowerCase() !== allowed.email.toLowerCase()) return { ok: false, reason: `adresse non officielle : ${e}` };

  for (const p of text.match(PHONE_RE) ?? []) {
    const digits = p.replace(/\D/g, '').replace(/^00/, '');
    if (digits.length < 8) continue;
    if (!(allowed.phoneDigits.endsWith(digits) || digits.endsWith(allowed.phoneDigits))) return { ok: false, reason: `numéro non officiel : ${p.trim()}` };
  }

  const lang = languageOf(text);
  if (lang !== 'unknown' && lang !== locale) return { ok: false, reason: `langue attendue : ${locale}` };

  for (const f of out.followUps) if (f.match(URL_RE) || f.match(EMAIL_RE)) return { ok: false, reason: 'question suggérée avec lien ou adresse' };

  return { ok: true, value: out };
}

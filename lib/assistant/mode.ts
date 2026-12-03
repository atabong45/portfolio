import type { AssistantMode } from './schema';

/** Pays où l'API du modèle impose des conditions payantes : UE, EEE, Suisse, Royaume-Uni (conception 7.4). */
const PRESET_COUNTRIES = new Set([
  'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE',
  'IS', 'LI', 'NO', 'CH', 'GB',
]);

type Env = Record<string, string | undefined>;

/**
 * Mode de l'assistant pour un visiteur. Le pays inconnu vaut « préécrit » en production (prudence) ;
 * en développement local, `ASSISTANT_FORCE_MODE` permet de tester les deux modes.
 */
export function resolveMode(country: string | null | undefined, env: Env = process.env): AssistantMode {
  const forced = env.ASSISTANT_FORCE_MODE;
  if (env.NODE_ENV !== 'production' && (forced === 'live' || forced === 'preset')) return forced;
  const code = country?.trim().toUpperCase();
  if (!code || !/^[A-Z]{2}$/.test(code)) return 'preset';
  return PRESET_COUNTRIES.has(code) ? 'preset' : 'live';
}

export function countryOf(headers: Headers): string | null {
  return headers.get('x-vercel-ip-country');
}

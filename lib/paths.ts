import type { FacetId, Locale } from '@/content/schema';

/** Chemins localisés, source unique pour next-intl (i18n/routing.ts) et pour les liens. */
export const PATHNAMES = {
  '/': '/',
  '/voir/[facette]': { fr: '/voir/[facette]', en: '/view/[facette]' },
  '/projets': { fr: '/projets', en: '/projects' },
  '/projets/[slug]': { fr: '/projets/[slug]', en: '/projects/[slug]' },
  '/lecture': { fr: '/lecture', en: '/quick-read' },
  '/mentions': { fr: '/mentions', en: '/legal' },
} as const;

export type RouteKey = keyof typeof PATHNAMES;

export const FACET_SLUGS: Record<FacetId, Record<Locale, string>> = {
  ia: { fr: 'ia', en: 'ai' },
  architecture: { fr: 'architecture', en: 'architecture' },
  'back-end': { fr: 'back-end', en: 'back-end' },
  'front-end': { fr: 'front-end', en: 'front-end' },
  devops: { fr: 'devops', en: 'devops' },
  securite: { fr: 'securite', en: 'security' },
};

const prefix = (locale: Locale) => (locale === 'fr' ? '' : `/${locale}`);

export function routePath(locale: Locale, key: Exclude<RouteKey, '/voir/[facette]' | '/projets/[slug]'>): string {
  const entry = PATHNAMES[key];
  const p = typeof entry === 'string' ? entry : entry[locale];
  return p === '/' ? prefix(locale) || '/' : `${prefix(locale)}${p}`;
}

/** Fiche projet (`/projets/makora`, `/en/projects/makora`). Les slugs de projet sont les mêmes dans les deux langues. */
export function projectPath(locale: Locale, slug: string): string {
  return `${prefix(locale)}${PATHNAMES['/projets/[slug]'][locale].replace('[slug]', slug)}`;
}

/** Ancre d'une section de l'accueil (`/#contact`, `/en#contact`). */
export function homeAnchor(locale: Locale, id: string): string {
  return `${prefix(locale) || '/'}#${id}`;
}

/** Chemin d'une facette ; `null` = lumière blanche (accueil). */
export function facetPath(locale: Locale, facet: FacetId | null): string {
  if (!facet) return prefix(locale) || '/';
  const seg = PATHNAMES['/voir/[facette]'][locale].replace('[facette]', FACET_SLUGS[facet][locale]);
  return `${prefix(locale)}${seg}`;
}

/** Retrouve la facette à partir d'un chemin de navigateur (`/voir/ia`, `/en/view/ai`, `/`). */
export function facetFromPath(pathname: string): FacetId | null | undefined {
  // Le préfixe /fr peut apparaître côté serveur (chemin interne réécrit par le proxy).
  const clean = pathname.replace(/\/+$/, '').replace(/^\/fr(?=\/|$)/, '') || '/';
  const m = clean.match(/^(?:\/(en))?\/(voir|view)\/([a-z-]+)$/);
  if (m) {
    const locale: Locale = m[1] === 'en' ? 'en' : 'fr';
    const found = (Object.keys(FACET_SLUGS) as FacetId[]).find((id) => FACET_SLUGS[id][locale] === m[3]);
    return found;
  }
  if (clean === '/' || clean === '/en') return null;
  return undefined; // pas une page d'expérience
}

export function facetIdFromSlug(locale: Locale, slug: string): FacetId | undefined {
  return (Object.keys(FACET_SLUGS) as FacetId[]).find((id) => FACET_SLUGS[id][locale] === slug);
}

/** Équivalent d'un chemin dans l'autre langue (sélecteur FR/EN). */
export function otherLocalePath(pathname: string): { locale: Locale; path: string } {
  const clean = pathname.replace(/\/+$/, '').replace(/^\/fr(?=\/|$)/, '') || '/';
  const from: Locale = clean === '/en' || clean.startsWith('/en/') ? 'en' : 'fr';
  const to: Locale = from === 'fr' ? 'en' : 'fr';
  const facet = facetFromPath(clean);
  if (facet !== undefined) return { locale: to, path: facetPath(to, facet) };
  const rest = from === 'en' ? clean.slice(3) || '/' : clean;
  const project = rest.match(/^\/(?:projets|projects)\/([a-z0-9-]+)$/);
  if (project) return { locale: to, path: projectPath(to, project[1]!) };
  for (const key of Object.keys(PATHNAMES) as RouteKey[]) {
    if (key === '/voir/[facette]' || key === '/projets/[slug]' || key === '/') continue;
    const entry = PATHNAMES[key];
    // Côté serveur, le chemin interne anglais garde les segments français (/en/projets) : on accepte les deux.
    if (typeof entry !== 'string' && (entry[from] === rest || entry.fr === rest)) return { locale: to, path: routePath(to, key) };
  }
  return { locale: to, path: facetPath(to, null) };
}

export function cvPath(locale: Locale): string {
  return locale === 'fr' ? '/cv' : '/en/resume';
}

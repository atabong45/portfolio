import 'server-only';
import { facets, profile, projects, timeline } from '@/content';
import type { Locale } from '@/content/schema';
import { facetPath, projectPath } from './paths';
import { SITE_URL } from './site';

const abs = (path: string) => `${SITE_URL}${path}`;
const PERSON_ID = (locale: Locale) => `${abs(facetPath(locale, null))}#stephane`;

/** `Person` : identité, formation, certifications (avec lien de vérification) et sujets maîtrisés. */
export function personJsonLd(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID(locale),
    name: profile.name,
    alternateName: profile.fullName,
    jobTitle: profile.title[locale],
    description: profile.summary[locale],
    url: abs(facetPath(locale, null)),
    image: abs(`${profile.photo.base}-960.webp`),
    email: `mailto:${profile.email}`,
    sameAs: [profile.github, ...(profile.linkedin ? [profile.linkedin] : [])],
    address: { '@type': 'PostalAddress', addressLocality: 'Douala', addressCountry: 'CM' },
    knowsLanguage: ['fr', 'en'],
    alumniOf: [{ '@type': 'CollegeOrUniversity', name: 'École nationale supérieure polytechnique de Yaoundé (ENSPY)' }],
    hasCredential: timeline.certifications.map((c) => ({
      '@type': 'EducationalOccupationalCredential',
      name: c.title,
      credentialCategory: 'certification',
      recognizedBy: { '@type': 'Organization', name: c.issuer },
      url: c.verify,
    })),
    knowsAbout: facets.map((f) => f.label[locale]),
  };
}

/** `CreativeWork` d'une fiche projet, rattaché à la personne par son identifiant. */
export function projectJsonLd(locale: Locale, slug: string) {
  const p = projects.find((x) => x.slug === slug);
  if (!p) return undefined;
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: p.title[locale],
    description: p.oneLiner[locale],
    url: abs(projectPath(locale, slug)),
    inLanguage: locale,
    author: { '@id': PERSON_ID(locale) },
    keywords: p.stack.join(', '),
    ...(p.links.code?.[0] ? { sameAs: p.links.code } : {}),
  };
}

/** Description de page : assemble des phrases jusqu'à une longueur utile pour un extrait de recherche (70 à 160 caractères). */
export function fitDescription(parts: string[], max = 160, min = 70): string {
  let out = '';
  for (const part of parts) {
    const next = out ? `${out} ${part}` : part;
    if (next.length <= max) out = next;
    else if (out.length >= min) break;
    else {
      const cut = next.slice(0, max - 1);
      out = `${cut.slice(0, Math.max(cut.lastIndexOf(' '), min))}…`;
      break;
    }
  }
  return out;
}

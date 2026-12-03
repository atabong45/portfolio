import 'server-only';
import { facets, method, profile, projects, timeline, whiteLight } from '@/content';
import type { FacetId, Locale } from '@/content/schema';
import { SITE_URL } from '@/lib/site';
import type { Allowed } from './guards';

const l = (v: { fr: string; en: string }, locale: Locale) => v[locale];

const LABELS = {
  fr: {
    identity: 'IDENTITÉ',
    facets: 'FACETTES (angles de lecture du profil)',
    projects: 'PROJETS',
    path: 'PARCOURS',
    method: 'COMMENT JE CONÇOIS',
    contact: 'CONTACT',
    never: 'À NE JAMAIS FAIRE',
    level: { coeur: 'cœur', signature: 'signature', levier: 'levier', reflexe: 'réflexe' },
    problem: 'Problème',
    work: 'Travail',
    results: 'Résultats',
    limits: 'Limites',
    decisions: 'Décisions',
    stack: 'Technologies',
    figures: 'Chiffres',
    role: 'Rôle',
    status: 'Statut',
    code: 'Code',
    demo: 'Démo',
    team: 'Équipe',
    proof: 'Preuve',
    tools: 'Outils',
    principle: 'Principe',
    education: 'Formation',
    experience: 'Expériences',
    certs: 'Certifications',
    pubs: 'Publications',
    notes: [
      'Ne rien dire de plus que ce dossier. Ne jamais citer d’employeur actuel, de salaire, de prétentions ni d’information sur une autre personne.',
      'Les projets d’archive sont de petits projets académiques ou d’équipe : ne pas les présenter comme des réalisations majeures.',
      'Les scores F1 bruts de MAKORA ne sont pas mis en avant : parler plutôt du taux de faux positifs et du protocole.',
    ],
  },
  en: {
    identity: 'IDENTITY',
    facets: 'FACETS (angles of reading the profile)',
    projects: 'PROJECTS',
    path: 'BACKGROUND',
    method: 'HOW I DESIGN',
    contact: 'CONTACT',
    never: 'NEVER DO',
    level: { coeur: 'core', signature: 'signature', levier: 'lever', reflexe: 'reflex' },
    problem: 'Problem',
    work: 'Work',
    results: 'Results',
    limits: 'Limits',
    decisions: 'Decisions',
    stack: 'Technologies',
    figures: 'Figures',
    role: 'Role',
    status: 'Status',
    code: 'Code',
    demo: 'Demo',
    team: 'Team',
    proof: 'Proof',
    tools: 'Tools',
    principle: 'Principle',
    education: 'Education',
    experience: 'Experience',
    certs: 'Certifications',
    pubs: 'Publications',
    notes: [
      'Say nothing beyond this dossier. Never mention a current employer, salary, expectations or information about another person.',
      'Archive projects are small academic or team projects: do not present them as major achievements.',
      'Raw F1 scores of MAKORA are not showcased: talk about the false-positive rate and the protocol instead.',
    ],
  },
} as const;

/**
 * Dossier de contenu passé en instructions système à chaque appel (conception 7.9). Construit à partir de `content/`
 * pour une seule langue : la langue de la réponse suit celle du visiteur, ce qui divise la taille par deux.
 */
export function buildDossier(locale: Locale): string {
  const L = LABELS[locale];
  const out: string[] = [];

  out.push(`## ${L.identity}`);
  out.push(`${profile.name} (${profile.fullName}) · ${l(profile.title, locale)}`);
  out.push(l(profile.hook, locale));
  out.push(l(profile.summary, locale));
  out.push(`${l(profile.location, locale)}. ${l(profile.availability, locale)}`);
  out.push(profile.languages.map((x) => l(x, locale)).join(' · '));
  out.push(`${l(whiteLight.label, locale)} : ${l(whiteLight.subtitle, locale)} ${whiteLight.proofs.map((p) => `${p.value} ${l(p.label, locale)}`).join(' ; ')}`);

  out.push(`\n## ${L.facets}`);
  for (const f of facets) {
    out.push(
      `### ${f.id} — ${l(f.label, locale)} (${L.level[f.level]})\n${l(f.subtitle, locale)}\n${L.principle} : ${l(f.principle, locale)}\n` +
        f.proofs.map((p) => `- ${p.value} ${l(p.label, locale)}`).join('\n') +
        `\n${f.highlights.map((h) => `- ${l(h, locale)}`).join('\n')}\n${L.tools} : ${f.tools.join(', ')}`,
    );
  }

  out.push(`\n## ${L.projects}`);
  for (const p of projects) {
    const lines = [`### ${p.slug} — ${l(p.title, locale)} [${p.tier}]`, l(p.oneLiner, locale)];
    lines.push(`${L.status} : ${p.status}${p.period ? ` · ${p.period}` : ''} · ${L.role} : ${l(p.role, locale)}`);
    if (p.team) lines.push(`${L.team} : ${l(p.team, locale)}`);
    if (p.keyFigures.length) lines.push(`${L.figures} : ${p.keyFigures.map((k) => `${k.value} ${l(k.label, locale)}`).join(' ; ')}`);
    lines.push(`${L.problem} : ${l(p.body.problem, locale)}`);
    lines.push(`${L.work} : ${l(p.body.work, locale)}`);
    if (p.body.results) lines.push(`${L.results} : ${l(p.body.results, locale)}`);
    if (p.body.limits) lines.push(`${L.limits} : ${l(p.body.limits, locale)}`);
    if (p.decisions.length) lines.push(`${L.decisions} : ${p.decisions.map((d) => `${l(d.title, locale)} → ${l(d.choice, locale)}`).join(' ; ')}`);
    lines.push(`${L.stack} : ${p.stack.join(', ')}`);
    const links = [...(p.links.code ?? []).map((u) => `${L.code} ${u}`), ...(p.links.demo ? [`${L.demo} ${p.links.demo}`] : [])];
    if (links.length) lines.push(links.join(' · '));
    out.push(lines.join('\n'));
  }

  out.push(`\n## ${L.path}`);
  out.push(`${L.education} : ${timeline.education.map((e) => `${e.period} ${l(e.title, locale)}, ${e.place}`).join(' ; ')}`);
  out.push(
    `${L.experience} :\n` +
      timeline.experience.map((e) => `- ${e.period} ${l(e.role, locale)}, ${e.org}. ${e.points.map((x) => l(x, locale)).join(' ')}`).join('\n'),
  );
  out.push(`${L.certs} : ${timeline.certifications.map((c) => `${c.title} (${c.year})`).join(' ; ')}`);
  if (timeline.publications.length) out.push(`${L.pubs} : ${timeline.publications.map((x) => `${l(x.title, locale)} — ${l(x.status, locale)}`).join(' ; ')}`);

  out.push(`\n## ${L.method}`);
  for (const m of method) out.push(`- ${l(m.title, locale)} : ${l(m.text, locale)} ${L.proof} (${m.proof.project}) : ${l(m.proof.text, locale)}`);

  out.push(`\n## ${L.contact}`);
  out.push(`E-mail : ${profile.email} · WhatsApp : ${profile.whatsapp.display} · GitHub : ${profile.github} · ${SITE_URL}`);

  out.push(`\n## ${L.never}`);
  for (const n of L.notes) out.push(`- ${n}`);

  return out.join('\n');
}

/** Estimation grossière (3,5 caractères par jeton, prudente pour du français) : suffit pour tenir un budget. */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 3.5);
}

/** Tout ce que le modèle peut citer : dérivé du contenu, jamais saisi à la main. */
export function buildAllowed(): Allowed {
  const urlPrefixes = new Set<string>([SITE_URL, profile.github, profile.siteRepo, profile.whatsapp.href]);
  for (const p of projects) {
    for (const u of p.links.code ?? []) urlPrefixes.add(u);
    if (p.links.demo) urlPrefixes.add(p.links.demo);
  }
  for (const c of timeline.certifications) urlPrefixes.add(c.verify);
  return {
    projectSlugs: new Set(projects.map((p) => p.slug)),
    facets: new Set(facets.map((f) => f.id as FacetId)),
    urlPrefixes: [...urlPrefixes],
    email: profile.email,
    phoneDigits: profile.whatsapp.href.replace(/\D/g, ''),
  };
}

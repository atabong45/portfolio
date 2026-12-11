import { z } from 'zod';

export const LOCALES = ['fr', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

export const FACET_IDS = ['ia', 'architecture', 'back-end', 'front-end', 'devops', 'securite'] as const;
export type FacetId = (typeof FACET_IDS)[number];

const text = z.string().trim().min(1);
export const localized = z.object({ fr: text, en: text });
export type Localized = z.infer<typeof localized>;

const facetId = z.enum(FACET_IDS);
const weight = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]);
const url = z.url({ protocol: /^https$/ });

export const figureSchema = z.object({
  value: text,
  label: localized,
  /** Où le chiffre a été vérifié (dépôt, CV, document). Jamais affiché, utilisé en revue. */
  source: text,
});

export const facetSchema = z.object({
  id: facetId,
  slug: z.object({ fr: z.string().regex(/^[a-z-]+$/), en: z.string().regex(/^[a-z-]+$/) }),
  /** Ordre dans le spectre (0 = haut du faisceau) et index de la face du prisme. */
  spectrum: z.number().int().min(0).max(5),
  face: z.number().int().min(0).max(5),
  label: localized,
  level: z.enum(['coeur', 'signature', 'levier', 'reflexe']),
  subtitle: localized,
  principle: localized,
  proofs: z.array(figureSchema).length(3),
  highlights: z.array(localized).min(2).max(5),
  tools: z.array(text).min(3),
});

export const whiteLightSchema = z.object({
  label: localized,
  subtitle: localized,
  proofs: z.array(figureSchema).length(3),
});

export const layerSchema = z.object({
  id: z.enum(['interface', 'api', 'domaine', 'donnees', 'ia', 'infra', 'securite']),
  title: localized,
  /** Un nom de technologie reste une chaîne ; un nom qui contient des mots (« Noyau à plugins ») est localisé. */
  components: z.array(z.object({ name: z.union([text, localized]), note: localized.optional() })).min(1),
});

/** Décision d'architecture, format ADR court : le choix et ses raisons. */
export const decisionSchema = z.object({ title: localized, choice: localized, why: localized });

/** Sections rédigées d'une fiche projet. Résultats et limites sont exigés pour les projets phares et solides (contrôle plus bas). */
export const bodySchema = z.object({
  problem: localized,
  work: localized,
  results: localized.optional(),
  limits: localized.optional(),
});

export const projectSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: localized,
  oneLiner: localized,
  status: z.enum(['production', 'recherche', 'academique', 'personnel', 'termine', 'stage']),
  /** Absente quand la date n’est pas établie : on n’invente jamais une période. */
  period: text.optional(),
  role: localized,
  tier: z.enum(['phare', 'solide', 'archive']),
  weights: z.record(facetId, weight).refine((w) => FACET_IDS.every((f) => f in w), 'Une pondération par facette'),
  readings: z.partialRecord(facetId, localized),
  keyFigures: z.array(figureSchema).max(4),
  layers: z.array(layerSchema),
  decisions: z.array(decisionSchema).default([]),
  body: bodySchema,
  stack: z.array(text).min(1),
  links: z.object({ code: z.array(url).optional(), demo: url.optional() }),
  media: z.array(z.object({ src: url, alt: localized, credit: text })).default([]),
  team: localized.optional(),
});

export const methodSchema = z
  .array(
    z.object({
      id: z.enum(['comprendre', 'modeliser', 'decider', 'construire', 'prouver', 'exploiter']),
      title: localized,
      text: localized,
      /** La preuve : un projet précis où l'étape a été pratiquée. */
      proof: z.object({ project: z.string().regex(/^[a-z0-9-]+$/), text: localized }),
    }),
  )
  .length(6);

export const profileSchema = z.object({
  name: text,
  fullName: text,
  initials: text,
  title: localized,
  hook: localized,
  summary: localized,
  location: localized,
  availability: localized,
  languages: z.array(localized),
  email: z.email(),
  whatsapp: z.object({ display: text, href: url }),
  github: url,
  linkedin: url.nullable(),
  photo: z.object({ base: text, alt: localized }),
  cv: z.object({ fr: text, en: text }),
  siteRepo: url,
  /** Annotations révélées par la radiographie sur l'en-tête de l'accueil. */
  notes: z.array(z.object({ key: z.enum(['identity', 'education', 'stack', 'signature', 'base']), value: localized })).length(5),
});

export const timelineSchema = z.object({
  education: z.array(z.object({ period: text, title: localized, place: text, note: localized.optional() })),
  experience: z.array(
    z.object({ period: text, role: localized, org: text, place: localized.optional(), points: z.array(localized).min(1) }),
  ),
  certifications: z.array(z.object({ year: text, title: text, issuer: text, verify: url })),
  publications: z.array(z.object({ title: localized, status: localized })),
});

export type Figure = z.infer<typeof figureSchema>;
export type Facet = z.infer<typeof facetSchema>;
export type WhiteLight = z.infer<typeof whiteLightSchema>;
export type Project = z.infer<typeof projectSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type Method = z.infer<typeof methodSchema>;
export type Decision = z.infer<typeof decisionSchema>;
export type Timeline = z.infer<typeof timelineSchema>;

import type { Project } from '../schema';

export const assistantRag: Project = {
  slug: 'assistant-support-rag',
  title: { fr: 'Assistant de support RAG', en: 'RAG support assistant' },
  oneLiner: {
    fr: 'Service de chat qui répond aux clients de plusieurs sites à partir de leur documentation, sans jamais mélanger les données d’un site à l’autre.',
    en: 'Chat service answering customers of several sites from their own documentation, never mixing one site’s data with another’s.',
  },
  status: 'termine',
  period: '2026',
  role: { fr: 'Conception et développement complets (projet personnel, non déployé).', en: 'End-to-end design and development (personal project, not deployed).' },
  tier: 'phare',
  weights: { ia: 3, architecture: 3, 'back-end': 3, 'front-end': 0, devops: 2, securite: 3 },
  readings: {
    ia: {
      fr: 'Analyse de la question, recherche hybride avec fusion RRF, réponse, puis vérification que chaque affirmation est soutenue par les sources ; module d’évaluation de la qualité.',
      en: 'Question analysis, hybrid retrieval with RRF fusion, answer, then a check that every claim is supported by sources; a quality-evaluation module.',
    },
    architecture: {
      fr: 'Ports et adaptateurs : un domaine en Python pur, un adaptateur par branchement externe, isolation stricte entre sites.',
      en: 'Ports and adapters: a pure-Python domain, one adapter per external dependency, strict isolation between sites.',
    },
    'back-end': {
      fr: 'Django, PostgreSQL avec pgvector, Redis et Celery ; 35 scénarios Hurl, fuzzing Schemathesis et règles Spectral sur le contrat d’API.',
      en: 'Django, PostgreSQL with pgvector, Redis and Celery; 35 Hurl scenarios, Schemathesis fuzzing and Spectral rules on the API contract.',
    },
    devops: {
      fr: 'Refus de démarrer sur configuration dangereuse, sauvegarde et restauration documentées dans un runbook.',
      en: 'Refuses to start on a dangerous configuration; backup and restore documented in a runbook.',
    },
    securite: {
      fr: 'Détection de consignes cachées dans la documentation, contrôles avant envoi (liens inconnus, données sensibles, langue), passage à un humain.',
      en: 'Detection of hidden instructions in documentation, pre-send checks (unknown links, sensitive data, language), human handoff.',
    },
  },
  keyFigures: [
    { value: '35', label: { fr: 'scénarios de test d’API', en: 'API test scenarios' }, source: 'assistant-service README' },
    { value: '4', label: { fr: 'étapes : analyse, recherche, réponse, vérification', en: 'stages: analysis, retrieval, answer, verification' }, source: 'assistant-service README' },
  ],
  layers: [
    { id: 'api', title: { fr: 'API', en: 'API' }, components: [{ name: 'Django' }, { name: 'Contrat OpenAPI' }] },
    { id: 'domaine', title: { fr: 'Domaine', en: 'Domain' }, components: [{ name: 'Ports et adaptateurs' }, { name: 'Isolation multi-sites' }] },
    { id: 'ia', title: { fr: 'IA', en: 'AI' }, components: [{ name: 'Recherche hybride · RRF' }, { name: 'Vérification par les sources' }] },
    { id: 'donnees', title: { fr: 'Données', en: 'Data' }, components: [{ name: 'PostgreSQL · pgvector' }, { name: 'Redis · Celery' }] },
    { id: 'securite', title: { fr: 'Sécurité', en: 'Security' }, components: [{ name: 'Anti-injection' }, { name: 'Contrôles avant envoi' }] },
  ],
  stack: ['Django', 'PostgreSQL', 'pgvector', 'Redis', 'Celery', 'Hurl', 'Schemathesis'],
  links: {},
  media: [
    {
      src: 'https://images.unsplash.com/photo-1550439062-609e1531270e?w=1600&q=80',
      alt: { fr: 'Code source affiché sur un écran sombre.', en: 'Source code on a dark screen.' },
      credit: 'Unsplash',
    },
  ],
};

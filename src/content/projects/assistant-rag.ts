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
    { id: 'api', title: { fr: 'API', en: 'API' }, components: [{ name: 'Django' }, { name: { fr: 'Contrat OpenAPI', en: 'OpenAPI contract' } }] },
    { id: 'domaine', title: { fr: 'Domaine', en: 'Domain' }, components: [{ name: { fr: 'Ports et adaptateurs', en: 'Ports and adapters' } }, { name: { fr: 'Isolation multi-sites', en: 'Multi-site isolation' } }] },
    { id: 'ia', title: { fr: 'IA', en: 'AI' }, components: [{ name: { fr: 'Recherche hybride · RRF', en: 'Hybrid retrieval · RRF' } }, { name: { fr: 'Vérification par les sources', en: 'Source-grounded verification' } }] },
    { id: 'donnees', title: { fr: 'Données', en: 'Data' }, components: [{ name: 'PostgreSQL · pgvector' }, { name: 'Redis · Celery' }] },
    { id: 'securite', title: { fr: 'Sécurité', en: 'Security' }, components: [{ name: 'Anti-injection' }, { name: { fr: 'Contrôles avant envoi', en: 'Pre-send checks' } }] },
  ],
  decisions: [
    {
      title: { fr: 'Ports et adaptateurs', en: 'Ports and adapters' },
      choice: { fr: 'Un domaine en Python pur et un adaptateur par branchement externe.', en: 'A pure-Python domain and one adapter per external dependency.' },
      why: { fr: 'On remplace la base, le modèle ou la file sans toucher aux règles, et les tests du domaine tournent sans infrastructure.', en: 'The database, model or queue can be swapped without touching the rules, and domain tests run without infrastructure.' },
    },
    {
      title: { fr: 'Vérifier avant d’envoyer', en: 'Verify before sending' },
      choice: { fr: 'Une étape de vérification par les sources, puis des contrôles avant envoi (liens inconnus, données sensibles, langue).', en: 'A source-grounding step, then pre-send checks (unknown links, sensitive data, language).' },
      why: { fr: 'Une réponse fluide n’est pas une réponse juste : chaque affirmation doit être soutenue par un extrait.', en: 'A fluent answer is not a correct one: every claim must be backed by an excerpt.' },
    },
    {
      title: { fr: 'Une isolation stricte entre sites', en: 'Strict isolation between sites' },
      choice: { fr: 'Chaque requête est bornée à un seul site, de la recherche à la réponse.', en: 'Each request is bounded to a single site, from retrieval to answer.' },
      why: { fr: 'Aucun mélange de données n’est possible entre deux clients.', en: 'No data can mix between two customers.' },
    },
    {
      title: { fr: 'Refuser de démarrer', en: 'Refusing to start' },
      choice: { fr: 'Le service refuse de démarrer sur une configuration dangereuse.', en: 'The service refuses to start on a dangerous configuration.' },
      why: { fr: 'Une erreur de configuration doit se voir au démarrage, pas en production devant un client.', en: 'A configuration mistake should show at startup, not in production in front of a customer.' },
    },
  ],
  body: {
    problem: { fr: 'Un support client doit répondre aux visiteurs de plusieurs sites à partir de la documentation de chacun, sans jamais mélanger les données d’un site avec celles d’un autre, et sans laisser le modèle inventer ou divulguer.', en: 'A support desk must answer visitors of several sites from each site’s own documentation, never mixing one site’s data with another’s, and without letting the model invent or leak.' },
    work: { fr: 'Un domaine en Python pur et un adaptateur par branchement externe (Django, PostgreSQL avec pgvector, Redis, Celery). Le pipeline enchaîne l’analyse de la question, la recherche hybride avec fusion RRF, la réponse, puis la vérification que chaque affirmation est soutenue par les sources. Avant l’envoi, les liens inconnus, les données sensibles et la langue sont contrôlés, avec correction automatique ; les consignes cachées dans la documentation sont détectées, et un passage à un humain est prévu.', en: 'A pure-Python domain and one adapter per external dependency (Django, PostgreSQL with pgvector, Redis, Celery). The pipeline chains question analysis, hybrid retrieval with RRF fusion, the answer, then a check that every claim is backed by the sources. Before sending, unknown links, sensitive data and language are checked with automatic correction; hidden instructions in the documentation are detected, and a handoff to a human is built in.' },
    results: { fr: 'Le contrat d’API est protégé par 35 scénarios Hurl, du fuzzing Schemathesis et des règles Spectral. Le service refuse de démarrer sur une configuration dangereuse, et la sauvegarde, la restauration et un runbook sont documentés. Un module d’évaluation mesure la qualité des réponses.', en: 'The API contract is guarded by 35 Hurl scenarios, Schemathesis fuzzing and Spectral rules. The service refuses to start on a dangerous configuration, and backup, restore and a runbook are documented. An evaluation module measures answer quality.' },
    limits: { fr: 'Terminé mais non déployé : aucun trafic réel ne l’a encore éprouvé, et aucun dépôt public n’est lié. L’accès aux données du client est en lecture seule, par conception.', en: 'Finished but not deployed: no real traffic has tested it yet, and no public repository is linked. Access to customer data is read-only by design.' },
  },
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
